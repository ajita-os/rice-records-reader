# Rice Records Reader

An Ajita checker demo. Where does this number come from?

A test page for reading rice field records back to their source rows. Open `index.html` in a browser. It runs in your browser: it makes no network request by itself, and it does not include the source files, only the values copied from them.

Made by one founder working with AI coding tools. Test build: source rows test page 0.3.0, 17 December 2026.

## Why

When field records are summarised or moved to other software, rows that share a label can be merged, a cell that says NA can be counted as zero, and a written zero can be dropped. On this page, two published rice sources stand in for a rice project's own records. The page leads from a figure back to its row and drafts a question for the person who keeps the records.

## What the page shows

**An Giang · 18 rows.** Appendix Table 1 of a 2019 workshop paper on greenhouse gas emissions and water management in rice fields in An Giang, Viet Nam, copied row by row. Rows 3 and 9 carry the same label, 2016 Su-Au · FAWD, with different values, 1.0 cm and 1.6 cm. The page keeps both rows, frames the pair and drafts a question. It does not say which label is right. As of 16 December 2026, Ajita has not asked the authors or the publisher.

**Philippines · 720 cells.** A public workbook of soil water potential readings, copied cell by cell: 3 sheets, 696 readings and 24 cells that say NA. Pick a cell. The page shows its sheet, row, date, depth and plot, the mean of its group, the cells the mean used and the cells left out because they say NA. A written 0 counts as one reading. Where two rows carry the same date and depth, the page says so, keeps both rows and adds a question. The group mean is computed by the page; it is not a figure published by the authors.

**Save the question with its source.** Asks your browser to save a `.txt` file with your question, the row or cell it is about, the name and SHA-256 of the source file, and the source citation.

**Compare the original file on this computer.** Download a source file from its publisher and choose it. The page computes the file's SHA-256 in your browser and compares it with the fingerprint of the copy the values were taken from.

**Excel and PDF keep improving. Why is this still needed?** The top of the page and a table further down set out what we saw when we put the same values into Microsoft Excel 16.0 (build 20326) on Windows on 16 and 17 December 2026: on the same 24 cells AVERAGE gives −24.55 and AVERAGEA gives −22.50; VLOOKUP and XLOOKUP return one of the two rows that share a label; a workbook opened and saved without changing a cell went from 8,548 to 8,551 bytes and its SHA-256 changed. Other versions and other spreadsheet programs were not tried. These are Ajita's own tests, not figures from the two sources. Excel is a Microsoft product; Microsoft has no connection with this page.

## Try it in two minutes

1. Open the page. Under **Three places to look**, press **Two rows, one label**. Row 3 of the table is selected and row 9 is framed. Read the notes under the value.
2. Press **Show the other row with this label**. The page moves to row 9.
3. Press **Two cells say NA**. The page shows the mean of 22 readings and names the two cells it left out. It also notes that row 24 has the same date and depth as row 25.
4. Press **A written zero**. The page counts the 0 as one reading and shows how the group mean would change if the 0 were treated as an empty cell.
5. Press **Tiếng Việt** to read the same page in Vietnamese.
6. Optional: download the workbook from the DOI in `SOURCES.md`, open **Philippines · 720 cells**, press **Choose a file to compare** and choose the download.

## What the page does not do

- It does not judge the studies, the data or anyone's work. A repeated label is a point to ask about, not a conclusion.
- It does not open your records. The only file it reads is one you choose for the fingerprint comparison, and it reads that file on your computer.
- It makes no network request by itself. Links to the sources open only when you click them.
- It does not replace the sources. The published documents stay the reference.
- It does not speak for the authors or publishers of the sources. They took no part in making this page and, as of 16 December 2026, have not reviewed it.

## How the values were checked

`tools/check_source_values.mjs` compares the values held in `index.html` with the report PDF and the workbook, cell by cell, and checks a list of facts about the two sources that the page relies on, such as the two file fingerprints, the label shared by rows 3 and 9 of Table 1 and the two cells that say NA. It reads the tables held in the page and the titles, DOI and version it cites. It does not check the page's other sentences, its other links or what its script does. It prints one line per check. It needs Node.js and `pdftotext` (run here with Xpdf pdftotext 4.06). `SOURCES.md` names the two files and their fingerprints.

    node tools/check_source_values.mjs index.html 20190710.pdf soil_water_potential_IRRI.xlsx [datacite.json]

The optional fourth argument is the DataCite record of the DOI, saved as JSON from https://api.datacite.org/dois/10.5281/zenodo.21539862. It adds seven checks of the citation.

On 17 December 2026 the program was run on build 0.3.0 with the report PDF downloaded from the JIRCAS website and the workbook downloaded from the Zenodo record: 38 checks, none failed. With the DOI record saved on 15 December 2026: 45 checks, none failed.

Build 0.3.0 was tried by an automated browser test in Microsoft Edge 159 and Google Chrome 159 on Windows, at desktop size and in a 390-pixel-wide phone view: 49 checks in each browser, none failed. As of 17 December 2026, the longer test run made on build 0.2.2 (2,611 checks in each of the two browsers, none failed) has not been repeated on build 0.3.0. The page has not been tried in Firefox, in Safari or on a real phone.

## Files

- `index.html`: the page. It is one file and loads no other file.
- `SOURCES.md`: the two sources, how they are cited, what was copied and what was added.
- `tools/check_source_values.mjs`: the comparison program.

No licence has been chosen yet for the page's own code and text. The two sources keep their own terms; see `SOURCES.md`.
