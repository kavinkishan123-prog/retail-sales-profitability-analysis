# Analysis Methodology

## Dataset and provenance

- **Dataset:** Tableau Sample Superstore, also listed as Superstore Sales.
- **Publisher:** Tableau Public sample data.
- **Publisher page:** https://public.tableau.com/app/resources/sample-data
- **Downloaded file:** `data/raw_data.csv`, downloaded 2026-11-29 from the public mirror at https://github.com/DataScienceRoadMapDSRM/Tableau-Dashboards-info/blob/main/Sample%20-%20Superstore.csv.
- **Usage note:** Tableau describes this as fictional sample data. The sample-data page does not state a separate license for this file; retain attribution and do not represent it as licensed open data.
- **Grain:** one row per product line, identified by `Row ID`. An `Order ID` can appear on multiple rows.

## Preparation

The raw file is retained unchanged. `scripts/analyze.py` checks the expected 21 source columns, strips leading/trailing whitespace from text fields, parses Order Date and Ship Date, validates numeric conversion for Sales, Quantity, Discount, and Profit, then adds:

- `Order Month`: first day of the order month, stored as a date key.
- `Order Year`: calendar year from Order Date.
- `Profit Margin`: line profit divided by line sales; blank for zero sales.
- `Discount Band`: 0%, 1-20%, 21-40%, or >40%. The bands use the source discount rate and the upper bound is inclusive.

No rows were removed: there were no exact duplicate rows. Repeated Order IDs were retained. Negative profit values were retained. The cleaned file is UTF-8 CSV; date values are ISO formatted. The raw file preserves its downloaded encoding and bytes.

## Quality checks

| Check | Result |
|---|---:|
| Source rows / cleaned rows | 9,994 / 9,994 |
| Source columns | 21 |
| Missing source values | 0 |
| Exact duplicate rows removed | 0 |
| Duplicate Row IDs | 0 |
| Order IDs with multiple product lines | 2,471 |
| Order date range | 2014-01-03 to 2017-12-30 |
| Sales equal to zero / below zero | 0 / 0 |
| Quantity at or below zero | 0 |
| Profit below zero | 1,871 rows retained |
| Invalid discount values outside 0-1 | 0 |
| Ship date before order date | 0 |

KPI totals are calculated independently from the raw source. Workbook totals are formulas over Cleaned_Data; category, regional, discount, and sub-category tables use SUMIF/COUNTIF formulas over the same rows. Monthly summaries use the month date key.

## KPI definitions

- **Total Sales:** sum of Sales across product-line rows.
- **Total Profit:** sum of Profit across product-line rows.
- **Profit Margin:** total profit divided by total sales.
- **Distinct Orders:** unique Order ID count; repeated line items are counted once.
- **Average Order Value:** total sales divided by distinct Order ID count.

## Interpretation

The transaction data are observational. Discount bands and correlation measures describe associations, not causal effects. The dataset is fictional and not representative of a particular real retailer. It covers four calendar years and a US-only sample; recommendations are hypotheses to investigate, not operational policy.

## Rebuild

1. Run `python scripts/analyze.py` with pandas installed.
2. Run `node scripts/create_workbook.mjs` with `@oai/artifact-tool` available in the workspace runtime.
3. Run `python report/build_report.py` with reportlab installed.
