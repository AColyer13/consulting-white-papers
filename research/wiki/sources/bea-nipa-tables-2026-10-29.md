# BEA NIPA tables, revised October 29, 2026

Wiki status: KEEP for the cells named below. A year-ago percent and a preceding-quarter annualized rate are different rows. See K70 and D37 in [[claim-gates]].

URL opened: <https://www.bea.gov/national/csv/dpga.csv>

The response was a 246-page PDF, producer line IronPdf, creation date D:20261029130040+00'00'. It was not a comma-separated file. Each table page prints "Last Revised On: Oct 29 2026 8:30AM - Next Release Date: Nov 25 2026 8:30AM."

## Table 1.1.1, page 1

Title: "Percent Change From Preceding Period in Real Gross Domestic Product." Unit line: "[Percent] Seasonally adjusted at annual rates."

The column headers are 2024, 2025, then 2025 Q3, 2025 Q4, 2026 Q1, 2026 Q2, and 2026 Q3. Line 1, gross domestic product: 3.0, 2.3, 3.9, 0.2, 2.5, 2.2, 3.4.

The 2024 cell of 3.0 percent and the 2025 cell of 2.3 percent are the annual rates already in [[bea-2026-annual-update]]. This page does not say either annual cell was revised on October 29. The 2026 Q2 cell of 2.2 and the 2026 Q3 cell of 3.4 match the news-release leads in [[bea-gdp-2026-q2-third-estimate]] and [[bea-gdp-2026-q3-advance]].

## Table 1.1.11, pages 11 and 12

Title: "Real Gross Domestic Product: Percent Change From Quarter One Year Ago." Unit line: "[Percent]." There is no "seasonally adjusted at annual rates" line on this table.

The column headers are 2025 Q3, 2025 Q4, 2026 Q1, 2026 Q2, and 2026 Q3. Line 1, gross domestic product: 2.6, 2.0, 2.6, 2.2, 2.1. The 2025 Q4 cell, 2.0 percent, is the percent change from the fourth quarter one year ago. [[bea-gdp-2025-second-table-5]] prints that same 2.0 in the fourth-quarter-to-fourth-quarter column for 2025. The annual cell on Table 1.1.1 is 2.3 percent. The 2.0 and the 2.3 are different columns.

Line 30, "Final sales to private domestic purchasers": 2.8, 2.4, 2.4, 2.8, 3.3. Footnote 1: "Final sales to domestic purchasers less government consumption expenditures and gross investment."

The 2026 Q2 year-ago cell for GDP is 2.2 percent. The 2026 Q3 year-ago cell is 2.1 percent. The note under the table says percent changes for real estimates "are calculated from corresponding quantity indexes" in NIPA tables 1.1.3, 1.2.3, 1.4.3, and 1.7.3. The November 25 workbook, [[bea-nipa-tables-2026-11-25]], leaves the 2026 Q2 cell at 2.2 and moves the 2026 Q3 cell from 2.1 to 2.3. The annual 2025 cell on this vintage stays 2.3.

## What these cells do not confirm

[[deloitte-us-economic-forecast-q3-2026]], dated 29 September 2026, says real GDP "was up 2.1% from a year earlier in the second quarter" and that real final sales to private domestic purchasers "was even stronger at 2.7%." Line 1’s second-quarter cell is 2.2, not 2.1. Line 30’s second-quarter cell is 2.8, not 2.7. The 2.1 on line 1 is the third-quarter cell. Treating the third-quarter cell as confirmation of the second-quarter sentence is D37. The August 26 workbook does print 2.1 and 2.7 for 2026Q2, and the September 30 workbook already prints this page’s 2.2 and 2.8. See [[bea-nipa-tables-2026-08-26]] and [[bea-nipa-tables-2026-09-30]].

On this vintage the second-quarter preceding-period rate and the second-quarter year-ago rate are both 2.2. The third-quarter pair is not: Table 1.1.1 prints 3.4 and Table 1.1.11 prints 2.1. The shared 2.2 does not make the two rows one series.

## Section 1 workbook, same publication day

Workbook: <https://apps.bea.gov/HistData/Files/Releases/GDP_and_PI/2026/Q3/Advance_October-29-2026/Section1all_xls.xlsx>

Sheet T10111-Q says "Data published October 29, 2026." Line 1, series A191RO, 2025Q4: 2.0. That matches the PDF cell above. Line 2, personal consumption expenditures, series DPCERO, 2025Q4: 2.1. Sheet T10101-A, line 2, series DPCERL, 2025: 2.6. The annual GDP cell on that sheet remains 2.3. The lowercase `histdata` path for this folder returned a 28-kilobyte shell. The `HistData` path above is the file that opened.
