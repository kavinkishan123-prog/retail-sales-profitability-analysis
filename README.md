# Retail Sales & Profitability Analysis

An Excel-first analysis of Tableau's fictional Sample Superstore, focused on revenue quality and profitability across product lines, regions, discount levels, and time.

## Executive results

The 9,994 order lines cover 2014-01-03 to 2017-12-30. Total sales were **$2,297,201**, total profit was **$286,397**, and overall profit margin was **12.5%** across **5,009 orders**. Transactions with discounts above 40% lost **$99,559** in aggregate; this is an association in the sample, not proof that discounting caused the losses.

See the [executive summary](report/executive_summary.pdf), [Excel workbook](excel/retail_analysis.xlsx), and [dashboard preview](screenshots/dashboard.png).

## Deliverables

- `data/raw_data.csv` - source file retained unchanged.
- `data/cleaned_data.csv` - validated rows with documented helper fields.
- `data/analysis_summary.json` - generated aggregate results used to build the report.
- `excel/retail_analysis.xlsx` - Raw_Data, Cleaned_Data, Analysis, and Dashboard worksheets.
- `screenshots/dashboard.png` - rendered dashboard.
- `report/executive_summary.pdf` - findings, recommendations, limits, and dashboard.
- `scripts/analyze.py`, `scripts/create_workbook.mjs`, and `report/build_report.py` - reproducible build steps.

## Key findings

- Technology generated the largest category profit: **$145,455**.
- Furniture's **$742,000** in sales produced **$18,451** profit, a **2.5%** margin.
- Tables lost **$17,725**; Bookcases lost **$3,473**.
- The above-40% discount band lost **$99,559** on **933** line items.
- West led regional sales and profit; Central had the lowest regional margin at **7.9%**.
- Sales rose in 2016 and 2017 after a 2015 dip; 2017 sales were **$733,215**.

## Source and method

The dataset is Tableau's **Sample Superstore / Superstore Sales** fictional retail dataset. Tableau's [sample data page](https://public.tableau.com/app/resources/sample-data) describes it as a dataset for exploring areas to improve in a fictitious retailer. The checked-in CSV was downloaded from a [public GitHub mirror](https://github.com/DataScienceRoadMapDSRM/Tableau-Dashboards-info/blob/main/Sample%20-%20Superstore.csv) on 2026-11-29; it is retained byte-for-byte as downloaded. Tableau's sample page does not state a separate license for this file, so this portfolio uses it with attribution for educational analysis and does not claim an open-data license. See [analysis methodology](docs/analysis-methodology.md) for provenance, transformations, checks, and limits.

## Rebuild

Run `scripts/analyze.py`, then `scripts/create_workbook.mjs` with the workspace dependency runtime, and finally `report/build_report.py`. The workbook's source tables have Excel filter controls and its charts are native, linked charts. Native PivotTables and slicers are not included because the workbook creation/export path does not reliably preserve them.

## Author

**Kavin Kishan S**  
Business Analytics Student | Germany  
[LinkedIn](https://www.linkedin.com/in/kavin-kishan-9b3a67365)
