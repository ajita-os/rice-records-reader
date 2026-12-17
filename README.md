# Rice Records Reader

[Try the Ajita checker](https://ajita-os.github.io/rice-records-reader/) · English and Vietnamese · Version 0.4.0

When someone challenges a reported number, can a reviewer recover the exact rows and repeat the calculation? Open `index.html` in a browser to try three examples. You can save the page and use it offline. It makes no automatic network requests.

## Why this matters

In [verification report VN001, page 6](https://www.jcm.go.jp/jc/wp-content/uploads/sites/3/JCM_VN001_Vrf_Rep_20160701_20170930.pdf#page=6), a Vietnamese freight project shortened the monitoring period for one review from 54 months to 15. The project had submitted no tachograph data from October 2017 onward.

The examples below ask a different question. Even if every row survives, would a second person get the same answer? They use two separately published rice sources. The numbers in the comparisons do not measure emissions or credit eligibility.

## Try it in two minutes

1. [Two rows, one label](https://ajita-os.github.io/rice-records-reader/#card1). Switch between rows 3 and 9. Select **Inspect the source** to find both readings in the table.
2. [Two cells say NA](https://ajita-os.github.io/rice-records-reader/#card2). Compare 22 readings with a calculation that treats two text cells as zero. The mean moves by 2.05 kPa.
3. [A written zero](https://ajita-os.github.io/rice-records-reader/#card3). Omit E4. The sum stays at −466, yet the mean moves from −16.64 to −17.26 kPa. The original values stay intact.
4. Choose **Draft a question**, edit the text, then **Save the question with its source**. A local text file includes the relevant source values and reference fingerprint. The page sends no message.
5. Switch to **Tiếng Việt** to inspect the same selection in Vietnamese. Your edits stay in memory for this session.

## What the page shows

**An Giang · 18 rows.** Appendix Table 1 of a 2019 workshop paper on greenhouse gas emissions and water management in rice fields in An Giang, Viet Nam, copied row by row. Rows 3 and 9 carry the same label, 2016 Su-Au · FAWD, with different values, 1.0 cm and 1.6 cm. The page keeps both rows, frames the pair and drafts a question. It does not say which label is right. As of 16 December 2026, Ajita has not asked the authors or the publisher.

**Philippines · 720 cells.** A public workbook of soil water potential readings, copied cell by cell: 3 sheets, 696 readings and 24 cells that say NA. Pick a cell. The page shows its sheet, row, date, depth and plot, the mean of its group, the cells the mean used and the cells left out because they say NA. A written 0 counts as one reading. Where two rows carry the same date and depth, the page says so, keeps both rows and adds a question. The group mean is computed by the page; it is not a figure published by the authors.

**Save the question with its source.** Asks your browser to save a `.txt` file with your question, the row or cell it is about, the name and SHA-256 of the source file, and the source citation.

**Compare the original file on this computer.** Download a source file from its publisher and choose it. The page computes the file's SHA-256 in your browser and compares it with the fingerprint of the copy the values were taken from.

**What the spreadsheet tests showed.** In separate workbooks with the same input values, Excel’s AVERAGE skipped the two NA cells and AVERAGEA counted them as zero. VLOOKUP and XLOOKUP returned the first matching row. COUNTIF found two. One test workbook grew from 8,548 to 8,551 bytes when saved again without editing any cell. The hash changed. A fingerprint alone cannot tell you which values changed. These tests used Microsoft Excel 16.0 (build 20326) on Windows on 16 and 17 December 2026. Other versions may behave differently. Microsoft has no connection with this demo.

## What the page does not do

- The checker uses two built-in examples. It does not open the proposed [.revi format](https://ajita-os.github.io/portfolio/#approach) or assess a real project.
- It does not judge the studies, the data or anyone's work. A repeated label is a point to ask about, not a conclusion.
- It does not open your records. The only file it reads is one you choose for the fingerprint comparison, and it reads that file on your computer.
- It makes no network request by itself. Links to the sources open only when you click them.
- It does not replace the sources. The published documents stay the reference.
- It does not speak for the authors or publishers of the sources. They took no part in making this page and, as of 16 December 2026, have not reviewed it.

## How the values were checked

`tools/check_source_values.mjs` compares the values held in `index.html` with the report PDF and the workbook, cell by cell, and checks a list of facts about the two sources that the page relies on, such as the two file fingerprints, the label shared by rows 3 and 9 of Table 1 and the two cells that say NA. It reads the tables held in the page and the titles, DOI and version it cites. It does not check the page's other sentences, its other links or what its script does. It prints one line per check. It needs Node.js and `pdftotext` (run here with Xpdf pdftotext 4.06). `SOURCES.md` names the two files and their fingerprints.

    node tools/check_source_values.mjs index.html 20190710.pdf soil_water_potential_IRRI.xlsx [datacite.json]

The optional fourth argument is the DataCite record of the DOI, saved as JSON from https://api.datacite.org/dois/10.5281/zenodo.21539862. It adds seven checks of the citation.

Build 0.4.0 passed all 45 source and citation checks on 17 December 2026. In Edge and Chrome, automated checks covered the 18 rows and 720 cells in both languages, each example link, saving questions with source values, file comparisons against both originals and modified copies, and layouts at 15 viewport widths from 320 to 1,920 pixels. These were browser tests on Windows. They do not measure usability with real reviewers.

Later on 17 December 2026, three text entries were reworded in both languages: the opening lines, the card about a software contract ending, and the first paragraph of “Why a new file format?”. The data, the calculations and the file comparison code did not change, and the build number stayed 0.4.0. On the reworded page, the 45 source and citation checks passed again. In Firefox 151 (Playwright build), Chrome 159 and Edge 159 on Windows, each original source file was reported as having the same SHA-256, and a copy with one byte changed was reported as different. In Firefox, the reworded text was also checked in both languages at four screen widths from 320 to 1,280 pixels: no page error, no outside request, no sideways scrolling. The longer browser run described above was not repeated. The page has not been tried in Safari or on a real phone.

## Earlier builds

On 17 December 2026 the program was run on build 0.3.0 with the report PDF downloaded from the JIRCAS website and the workbook downloaded from the Zenodo record: 38 checks, none failed. With the DOI record saved on 15 December 2026: 45 checks, none failed.

Build 0.3.0 was tried by an automated browser test in Microsoft Edge 159 and Google Chrome 159 on Windows, at desktop size and in a 390-pixel-wide phone view: 49 checks in each browser, none failed. As of 17 December 2026, the longer test run made on build 0.2.2 (2,611 checks in each of the two browsers, none failed) has not been repeated on build 0.3.0. That build was not tried in Firefox, in Safari or on a real phone. Firefox was first tried on build 0.4.0 (see above).

## Files

- `index.html`: the page. It is one file and loads no other file.
- `SOURCES.md`: the two sources, how they are cited, what was copied and what was added.
- `tools/check_source_values.mjs`: the comparison program.

No licence has been chosen yet for the page's own code and text. The two sources keep their own terms; see `SOURCES.md`.
