# Sources

The page copies values from two public sources. The authors and publishers of these sources took no part in making this page and, as of 16 December 2026, have not reviewed it.

## 1. An Giang · Results of water management

Source: JIRCAS website (https://www.jircas.go.jp/sites/default/files/2019/20190710.pdf) (accessed on 2026/12/15).

Created by Ajita based on Appendix Table 1 of the Climate Change Project (JIRCAS-CTU) workshop paper “Policy suggestions corresponding to technology for the mitigation of greenhouse gas emissions from rice cultivation in the Mekong Delta, Vietnam”, An Giang, February 28, 2019 (printed page 20, PDF page 21).

- Copied: the 18 data rows of Appendix Table 1 and its column names, as printed.
- Added by Ajita, and not made by JIRCAS: the row numbers, the layout, the notes, the drafted questions and, in the part of the page about spreadsheets, what Microsoft Excel returned when Ajita looked the repeated label up in a copy of these rows.
- File the values were taken from: `20190710.pdf`, 961,629 bytes, SHA-256 `ca9235ca74de9d549a897ccb0731858ad267e2893a9e06cecefdd46dac3a2335`, downloaded from the address above on 2026/12/15.
- Where the table is. The appendix starts on PDF page 21 and prints this table under the caption “Table 1 Results of water management”. The report's body text (section 4.1) refers to these results as “Table 4 (Appendix)”. This page uses the caption.
- Citation form. The JIRCAS Website Terms of Use (https://www.jircas.go.jp/en/about/guide, read 2026/12/15) say: “The user must cite the source when using the Content.” They also say: “If you have edited the Content for use, you must include a statement expressing that the content has been edited, in addition to the abovementioned source citation, but not in any way that making public or using edited information in a format that may be misconstrued as having been created by the Government of Japan (or its ministries and/or agencies).” The citation above is modelled on the examples given on that page.

What the page says about the repeated label, and no more than this: rows 3 and 9 of Appendix Table 1 both read 2016 Su-Au · FAWD, with 1.0 cm and 1.6 cm; rows 4 and 10 both read 2016 Su-Au · CF. Elsewhere in the same appendix, Tables 3 and 4 (PDF page 22) print the second season as 2015 Su-Au; Tables 7 and 9 (PDF pages 23 and 24) print it as 2016 Su-Au. As of 16 December 2026, Ajita has not asked the authors or the publisher which reading is intended.

## 2. Philippines · Soil water potential workbook

Ting, T.-C., Schafer, S., Natividad, M., Henry, A., Eizenga, G. and Wang, D. (2026). “Phenotypes of 32 tropical japonica rice genotypes under non-continuously flooded and continuously flooded conditions at International Rice Research Institute in the Philippines” (version 1.0.0). Zenodo. https://doi.org/10.5281/zenodo.21539862

Licence named in the DOI record at DataCite (read 2026/12/15): Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/legalcode

- Copied: the cells of the file `soil_water_potential_IRRI.xlsx` (3 sheets: 2023WS, 2024DS and 2024WS; 696 readings and 24 cells that say NA). No value was changed.
- Changes made by Ajita: Excel day numbers in column A are shown as dates; the row numbers, the notes, the group mean and the drafted questions were added, and so were the means under another reading (NA cells counted as 0, a written 0 left out) and, in the part of the page about spreadsheets, what Microsoft Excel returned for a copy of the same cells.
- File the values were taken from: `soil_water_potential_IRRI.xlsx`, 15,015 bytes, SHA-256 `4f61f33d4e0f1045a7b016ef22747ec4989880c8e51240851b40e2ac131ef88b`. A copy downloaded with a browser from the Zenodo record (https://zenodo.org/records/21539862) on 2026/12/16 has the same size and the same SHA-256.
- What the record says about the file. The abstract in the DOI record says: “Soil water potential data, measured using tensiometers installed at different plots under non-CF conditions, are available in soil_water_potential_IRRI.xlsx.” The description file published with the record, `README_for_phenotyping_32TRJ_IRRI.docx`, covers the phenotyping workbook and has no entry for this file (read 2026/12/16).
- How the page reads the cells is Ajita's reading, not the authors': a cell that says NA is left out of the mean, and a written 0 counts as one reading. The group mean is computed by the page; it is not a figure published by the authors. The means under another reading are printed to show how far the figure moves; the page does not put them forward as the right ones.

What the page says about rows that share a date, and no more than this: in sheet 2024DS, rows 24 and 25 both carry 2024-03-27 at a depth of 15 cm, and rows 48 and 49 both carry 2024-03-27 at 30 cm. Rows 25 and 49 repeat the row above in two plot columns (D and F) and say NA in the other six. The page keeps all four rows, counts each number in its group mean and adds a question to the draft. As of 16 December 2026, Ajita has not asked the authors what these rows record.

## 3. Check this page against the sources

1. Download the two files from the addresses above.
2. On the page, open the source the file belongs to (**An Giang · 18 rows** or **Philippines · 720 cells**), press **Choose a file to compare** and choose the download. The page says whether the download has the same SHA-256 as the copy the values were taken from.
3. To compare the values themselves, run the program in `tools/`:

       node tools/check_source_values.mjs index.html 20190710.pdf soil_water_potential_IRRI.xlsx

   It needs Node.js and `pdftotext`. It reads the three files and prints one line per check. It was run with Xpdf pdftotext 4.06 and reads the report table in `-raw` mode. With that version, `-layout` mode puts the columns of this table out of line, so use `-raw` when checking by hand.
