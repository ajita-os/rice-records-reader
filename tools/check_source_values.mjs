// This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not
// distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// check_source_values.mjs (2026-12-16): compares the values held in the source-rows page
// with the two source files, cell by cell, and checks a list of facts about the two sources that the page relies on.
// It reads the tables held in the page and the titles, DOI and version it cites. It does not check the page's
// other sentences, its other links or what its script does.
// Usage: node check_source_values.mjs <page.html> <report.pdf> <workbook.xlsx> [datacite.json]
// The optional fourth argument is the DataCite record of the DOI, saved as JSON; it adds the citation checks.
// Needs pdftotext on PATH. Reads files only. No network, no clock. Exit 1 when any check fails.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { inflateRawSync } from 'node:zlib';

const [, , PAGE_PATH, PDF_PATH, XLSX_PATH, DATACITE_PATH] = process.argv;
if (!PAGE_PATH || !PDF_PATH || !XLSX_PATH) {
  console.error('usage: node check_source_values.mjs <page.html> <report.pdf> <workbook.xlsx> [datacite.json]');
  process.exit(2);
}
let passed = 0;
let failed = 0;
const check = (pass, name, detail = '') => {
  if (pass) passed += 1;
  else failed += 1;
  console.log(`${pass ? 'OK  ' : 'FAIL'}  ${name}${detail ? ' | ' + detail : ''}`);
};
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const squash = (text) => text.replace(/\s+/g, ' ').trim();

// ---------- the page ----------
const page = readFileSync(PAGE_PATH, 'utf8');
const literal = (name, open, close) => {
  const m = new RegExp(`^const ${name}=(\\${open}.*\\${close});\\s*$`, 'm').exec(page);
  if (!m) throw new Error(`literal "${name}" not found in the page`);
  return m[1];
};
const rows = JSON.parse(literal('rows', '[', ']'));
const book = JSON.parse(literal('book', '{', '}'));
const HEAD = JSON.parse(literal('HEAD', '[', ']').replace(/'/g, '"'));
const stringConst = (name) => {
  const m = new RegExp(`^const ${name}='([^']*)';\\s*$`, 'm').exec(page);
  if (!m) throw new Error(`string "${name}" not found in the page`);
  return m[1];
};
const PAPER = stringConst('PAPER').replace(/[“”]/g, '');
const DATASET = stringConst('DATASET').replace(/[“”]/g, '');
const sourceEntry = (key) => {
  const m = new RegExp(`^${key}:\\{file:'([^']+)',size:(\\d+),hash:'([0-9a-f]{64})',url:'([^']+)'\\},?\\s*$`, 'm').exec(page);
  if (!m) throw new Error(`source "${key}" not found in the page`);
  return { file: m[1], size: Number(m[2]), hash: m[3], url: m[4] };
};
const SRC = { vn: sourceEntry('vn'), ph: sourceEntry('ph') };

// ---------- the report (PDF) ----------
const pdf = readFileSync(PDF_PATH);
check(pdf.length === SRC.vn.size, 'report: size equals the size the page shows', `${pdf.length} vs ${SRC.vn.size}`);
check(sha(pdf) === SRC.vn.hash, 'report: SHA-256 equals the fingerprint the page shows', sha(pdf));
const pdfText = (from, to, mode) => execFileSync('pdftotext', [mode, '-f', String(from), '-l', String(to), PDF_PATH, '-'], { encoding: 'utf8', maxBuffer: 1 << 26 });
const p1 = squash(pdfText(1, 1, '-raw'));
check(p1.toUpperCase().includes(squash(PAPER).toUpperCase()), 'report: page 1 carries the paper title the page cites');
check(p1.includes('CLIMATE CHANGE PROJECT (JIRCAS-CTU) WORKSHOP'), 'report: page 1 carries the workshop line');
check(p1.includes('An Giang, February 28, 2019'), 'report: page 1 carries the place and date');
const p21 = pdfText(21, 21, '-raw').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
check(p21[0] === '20', 'report: PDF page 21 is printed page 20', p21[0]);
check(p21.includes('APPENDIX') && p21.includes('Table 1 Results of water management'), 'report: caption "Table 1 Results of water management" under APPENDIX');
const rowPattern = /^(\d{4}) (Sp-Su|Su-Au|Wi-Sp) (FAWD|CF) (-?\d+\.\d) (-?\d+\.\d) (-?\d+\.\d) (-?\d+\.\d)$/;
const pdfRows = p21.filter((s) => rowPattern.test(s)).map((s) => rowPattern.exec(s).slice(1));
check(pdfRows.length === 18 && rows.length === 18, 'Table 1: 18 data rows in the PDF text and 18 in the page', `${pdfRows.length} / ${rows.length}`);
let differing = 0;
for (let i = 0; i < Math.max(pdfRows.length, rows.length); i += 1) {
  const a = (pdfRows[i] || []).join('|');
  const b = (rows[i] || []).join('|');
  if (a !== b) {
    differing += 1;
    console.log(`     row ${i + 1}: PDF "${a}" vs page "${b}"`);
  }
}
check(differing === 0, 'Table 1: all 18 rows equal, field by field and in the same order', `${differing} rows differ`);
const headStart = p21.indexOf('Season');
const headEnd = p21.findIndex((s) => rowPattern.test(s));
const printedHeader = squash(p21.slice(headStart, headEnd).join(' '));
check(printedHeader === HEAD.slice(1).join(' '), 'Table 1: column names equal the printed header', printedHeader);
const labels = rows.map((r) => `${r[0]} ${r[1]} ${r[2]}`);
check(new Set(labels).size === 16, 'Table 1: 18 rows carry 16 different labels', String(new Set(labels).size));
check(labels[2] === labels[8] && labels[2] === '2016 Su-Au FAWD' && rows[2][5] === '1.0' && rows[8][5] === '1.6', 'Table 1: rows 3 and 9 both read 2016 Su-Au FAWD, with 1.0 and 1.6 cm');
check(labels[3] === labels[9] && labels[3] === '2016 Su-Au CF', 'Table 1: rows 4 and 10 both read 2016 Su-Au CF');
const seasons = rows.filter((_, i) => i % 2 === 0).map((r) => `${r[0]} ${r[1]}`);
check(rows.every((r, i) => r[2] === (i % 2 === 0 ? 'FAWD' : 'CF') && `${r[0]} ${r[1]}` === seasons[i >> 1]) && seasons.length === 9, 'Table 1: nine pairs of rows, FAWD then CF');
const seasonLine = (pageNumber, caption) => {
  const lines = pdfText(pageNumber, pageNumber, '-layout').split(/\r?\n/);
  const i = lines.findIndex((s) => s.trim().startsWith(caption + ' '));
  if (i === -1) return null;
  const j = lines.findIndex((s, k) => k > i && /\d{4} Sp-Su/.test(s));
  return j === -1 ? null : squash(lines[j]);
};
const firstSix = (year) => `2015 Sp-Su ${year} Su-Au 2016 Wi-Sp 2016 Sp-Su 2016 Su-Au 2017 Wi-Sp`;
check(seasonLine(22, 'Table 3') === firstSix('2015'), 'report: Appendix Table 3 (PDF page 22) prints the second season as 2015 Su-Au', String(seasonLine(22, 'Table 3')));
check(seasonLine(22, 'Table 4') === firstSix('2015'), 'report: Appendix Table 4 (PDF page 22) prints the second season as 2015 Su-Au', String(seasonLine(22, 'Table 4')));
check(seasonLine(23, 'Table 7') === firstSix('2016'), 'report: Appendix Table 7 (PDF page 23) prints the second season as 2016 Su-Au', String(seasonLine(23, 'Table 7')));
check(seasonLine(24, 'Table 9') === firstSix('2016'), 'report: Appendix Table 9 (PDF page 24) prints the second season as 2016 Su-Au', String(seasonLine(24, 'Table 9')));
const allText = squash(pdfText(1, 30, '-raw'));
check(/FAWD \(farmers.{0,2} AWD\)/.test(allText), 'report: defines FAWD as farmers\' AWD');
check(/AWD \(alternate wetting and drying\)/.test(allText), 'report: defines AWD as alternate wetting and drying');
check(/continuous flooding method \(CF\)/.test(allText), 'report: defines CF as the continuous flooding method');
check(allText.includes('Water level was measured from the sowing day to the harvesting day with field water tubes at three points per experimental site.'), 'report: says water level was measured from sowing to harvest with field water tubes at three points per experimental site');
check(allText.includes('are shown in Table 4 (Appendix).'), 'report: the body text refers to the water management results as "Table 4 (Appendix)"');

// ---------- the workbook (xlsx = ZIP of XML) ----------
const workbookBytes = readFileSync(XLSX_PATH);
check(workbookBytes.length === SRC.ph.size, 'workbook: size equals the size the page shows', `${workbookBytes.length} vs ${SRC.ph.size}`);
check(sha(workbookBytes) === SRC.ph.hash, 'workbook: SHA-256 equals the fingerprint the page shows', sha(workbookBytes));
const unzip = (buf) => {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  if (e < 0) throw new Error('workbook: no ZIP end record');
  const count = buf.readUInt16LE(e + 10);
  let p = buf.readUInt32LE(e + 16);
  const entries = new Map();
  for (let k = 0; k < count; k += 1) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('workbook: bad ZIP directory entry');
    const method = buf.readUInt16LE(p + 10);
    const compressedSize = buf.readUInt32LE(p + 20);
    const originalSize = buf.readUInt32LE(p + 24);
    const nameLength = buf.readUInt16LE(p + 28);
    const extraLength = buf.readUInt16LE(p + 30);
    const commentLength = buf.readUInt16LE(p + 32);
    const offset = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLength);
    const start = offset + 30 + buf.readUInt16LE(offset + 26) + buf.readUInt16LE(offset + 28);
    const raw = buf.subarray(start, start + compressedSize);
    const content = method === 0 ? raw : inflateRawSync(raw);
    if (content.length !== originalSize) throw new Error(`workbook: ${name} has an unexpected length`);
    entries.set(name, content.toString('utf8'));
    p += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
};
const zip = unzip(workbookBytes);
const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const sharedStrings = [...(zip.get('xl/sharedStrings.xml') || '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => decode([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')));
const targets = {};
for (const m of zip.get('xl/_rels/workbook.xml.rels').matchAll(/<Relationship ([^>]*)\/>/g)) {
  const id = /Id="([^"]+)"/.exec(m[1]);
  const target = /Target="([^"]+)"/.exec(m[1]);
  if (id && target) targets[id[1]] = 'xl/' + target[1].replace(/^\/?xl\//, '');
}
const sheets = [...zip.get('xl/workbook.xml').matchAll(/<sheet ([^>]*)\/>/g)].map((m) => ({ name: decode(/name="([^"]+)"/.exec(m[1])[1]), path: targets[/r:id="([^"]+)"/.exec(m[1])[1]] }));
check(sheets.map((s) => s.name).join(',') === Object.keys(book).join(','), 'workbook: sheet names and order equal the page', sheets.map((s) => s.name).join(','));
let readings = 0;
let naCells = 0;
let cellsDiffer = 0;
let missingInPage = 0;
let extraInPage = 0;
for (const sheet of sheets) {
  const xml = zip.get(sheet.path);
  const actual = {};
  for (const m of xml.matchAll(/<c ([^>]*?)(\/>|>([\s\S]*?)<\/c>)/g)) {
    const ref = /r="([A-Z]+\d+)"/.exec(m[1])[1];
    const type = (/ t="([^"]+)"/.exec(m[1]) || [])[1];
    const inner = m[3] || '';
    const v = (/<v>([\s\S]*?)<\/v>/.exec(inner) || [])[1];
    const inline = (/<is>[\s\S]*?<t[^>]*>([\s\S]*?)<\/t>/.exec(inner) || [])[1];
    let value = null;
    if (type === 's' && v != null) value = sharedStrings[Number(v)];
    else if (type === 'inlineStr') value = decode(inline ?? '');
    else if (v != null) value = decode(v);
    if (value !== null && value !== '') actual[ref] = value;
  }
  const pageCells = book[sheet.name] || {};
  for (const [ref, value] of Object.entries(actual)) {
    if (!(ref in pageCells)) {
      missingInPage += 1;
      console.log(`     ${sheet.name}!${ref}: in the workbook ("${value}"), not in the page`);
    } else if (pageCells[ref] !== value) {
      cellsDiffer += 1;
      console.log(`     ${sheet.name}!${ref}: workbook "${value}" vs page "${pageCells[ref]}"`);
    }
    if (/^[C-Z]\d+$/.test(ref) && Number(ref.slice(1)) > 2) {
      if (value === 'NA') naCells += 1;
      else readings += 1;
    }
  }
  for (const ref of Object.keys(pageCells)) {
    if (!(ref in actual)) {
      extraInPage += 1;
      console.log(`     ${sheet.name}!${ref}: in the page ("${pageCells[ref]}"), not in the workbook`);
    }
  }
}
check(cellsDiffer === 0 && missingInPage === 0 && extraInPage === 0, 'workbook: every cell equals the page, and neither side holds a cell the other lacks', `differ ${cellsDiffer}, missing in page ${missingInPage}, extra in page ${extraInPage}`);
check(readings === 696 && naCells === 24, 'workbook: 696 readings and 24 cells that say NA (720 data cells)', `${readings} readings, ${naCells} NA`);
const ds = book['2024DS'];
const ws = book['2024WS'];
check(ds.C3 === '-12' && ds.C25 === 'NA' && ds.C26 === 'NA' && ws.E4 === '0', 'workbook: the shortcut cells read -12 (2024DS!C3), NA (2024DS!C25, C26) and 0 (2024WS!E4)');
// one plot column at one depth = one group, as the page forms it
const groupOf = (cells, column, row) => {
  const keys = Object.keys(cells).filter((k) => k[0] === column && /^\d+$/.test(k.slice(1)) && Number(k.slice(1)) > 2 && cells['B' + k.slice(1)] === cells['B' + row]);
  const numbers = keys.filter((k) => cells[k] !== 'NA').map((k) => Number(cells[k]));
  return { cells: keys.length, readings: numbers.length, sum: numbers.reduce((a, b) => a + b, 0) };
};
const two = (x) => x.toFixed(2);
const gC = groupOf(ds, 'C', 25);
check(gC.cells === 24 && gC.readings === 22 && gC.sum === -540 && two(gC.sum / gC.readings) === '-24.55', 'workbook: 2024DS, plot in column C, depth of row 25: 24 cells, 22 readings, sum -540, mean -24.55', `${gC.cells} cells, ${gC.readings} readings, sum ${gC.sum}`);
check(ds.C1 === 'Plot_4' && ds.B25 === '15' && ds.C2 === 'kPa', 'workbook: column C of 2024DS is Plot_4 in kPa, and row 25 is at 15 cm', `${ds.C1}, ${ds.C2}, ${ds.B25}`);
check(two(gC.sum / gC.cells) === '-22.50', 'workbook: counted as 0, the two NA cells of that group would give a mean of -22.50', two(gC.sum / gC.cells));
const isoDate = (serial) => new Date(Math.round((Number(serial) - 25569) * 86400000)).toISOString().slice(0, 10);
check(ws.E1 === 'Plot_75' && ws.E2 === 'kPa' && ws.B4 === '30' && isoDate(ws.A4) === '2024-07-22', 'workbook: column E of 2024WS is Plot_75 in kPa, and row 4 is 2024-07-22 at 30 cm', `${ws.E1}, ${ws.E2}, ${ws.B4}, ${isoDate(ws.A4)}`);
const gE = groupOf(ws, 'E', 4);
check(gE.cells === 28 && gE.readings === 28 && gE.sum === -466 && two(gE.sum / gE.readings) === '-16.64' && two(gE.sum / (gE.readings - 1)) === '-17.26', 'workbook: 2024WS, plot in column E, depth of row 4: 28 readings, sum -466, mean -16.64, and -17.26 without the 0 in E4', `${gE.cells} cells, ${gE.readings} readings, sum ${gE.sum}`);
const zeros = [];
const sameDateAndDepth = [];
for (const [name, cells] of Object.entries(book)) {
  const seen = new Map();
  for (const [ref, value] of Object.entries(cells)) {
    const row = Number(ref.slice(1));
    if (/^[C-Z]\d+$/.test(ref) && row > 2 && value !== 'NA' && Number(value) === 0) zeros.push(`${name}!${ref}`);
    if (/^A\d+$/.test(ref) && row > 2) {
      const key = `${value}|${cells['B' + row]}`;
      seen.set(key, [...(seen.get(key) || []), row]);
    }
  }
  for (const group of seen.values()) if (group.length > 1) sameDateAndDepth.push(`${name}:${group.join('+')}`);
}
check(zeros.join(',') === '2024WS!E4', 'workbook: 2024WS!E4 is the only data cell that holds 0', zeros.join(','));
check(sameDateAndDepth.join(' ') === '2024DS:24+25 2024DS:48+49' && isoDate(ds.A24) === '2024-03-27' && ds.B24 === '15' && isoDate(ds.A48) === '2024-03-27' && ds.B48 === '30', 'workbook: in 2024DS, rows 24 and 25 share date and depth (2024-03-27, 15 cm) and so do rows 48 and 49 (30 cm); no other rows do', sameDateAndDepth.join(' '));
const repeats = (upper, lower) => ['D', 'F'].every((c) => ds[c + upper] === ds[c + lower] && ds[c + lower] !== 'NA') && ['C', 'E', 'G', 'H', 'I', 'J'].every((c) => ds[c + upper] !== 'NA' && ds[c + lower] === 'NA');
check(repeats(24, 25) && repeats(48, 49) && ds.C24 === '-24', 'workbook: rows 25 and 49 of 2024DS repeat the row above in columns D and F and say NA in the six other plot columns; C24 holds -24');
const gD = groupOf(ds, 'D', 25);
check(ds.D1 === 'Plot_20' && gD.readings === 24 && two(gD.sum / gD.readings) === '-23.75' && two((gD.sum - Number(ds.D25)) / (gD.readings - 1)) === '-23.57', 'workbook: Plot_20 at 15 cm in 2024DS: mean -23.75 over 24 readings, and -23.57 without row 25', `${ds.D1}, ${gD.readings} readings, sum ${gD.sum}`);

// ---------- the DOI record (optional) ----------
if (DATACITE_PATH) {
  const record = JSON.parse(readFileSync(DATACITE_PATH, 'utf8'));
  const a = record.data ? record.data.attributes : record;
  check(a.titles[0].title === DATASET, 'DOI record: title equals the title the page cites');
  check(a.creators.map((c) => c.name.split(',')[0]).join(', ') === 'Ting, Schafer, Natividad, Henry, Eizenga, Wang', 'DOI record: six creators in the cited order');
  check(String(a.publicationYear) === '2026' && a.publisher === 'Zenodo', 'DOI record: Zenodo, 2026');
  check(a.rightsList.length === 1 && a.rightsList[0].rights === 'Creative Commons Attribution 4.0 International' && a.rightsList[0].rightsUri === 'https://creativecommons.org/licenses/by/4.0/legalcode', 'DOI record: one licence entry, with the name and address the page cites');
  check(page.includes('https://doi.org/' + a.doi) && SRC.ph.url === 'https://doi.org/' + a.doi, 'DOI record: DOI equals the one the page links to', a.doi);
  check(String(a.version) === '1.0.0' && page.includes(', version 1.0.0, Zenodo'), 'DOI record: version 1.0.0, as the page cites', String(a.version));
  const abstract = squash((a.descriptions || []).map((d) => d.description).join(' '));
  check(abstract.includes('Soil water potential data, measured using tensiometers installed at different plots under non-CF conditions, are available in soil_water_potential_IRRI.xlsx.'), 'DOI record: the abstract describes the workbook as soil water potential data measured using tensiometers under non-CF conditions');
}
console.log(`TOTAL: ${passed + failed} checks, ${passed} OK, ${failed} FAIL`);
process.exit(failed ? 1 : 0);
