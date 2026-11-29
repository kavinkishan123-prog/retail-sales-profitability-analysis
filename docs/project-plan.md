# Project Plan: Retail Sales & Profitability Analysis

## Business question
How can a retail business improve revenue quality and profitability by understanding product categories, regions, discounting, and monthly trends?

## Scope
- Inspect and document the source data before changing it.
- Clean data while preserving the original file.
- Calculate core sales and profitability KPIs.
- Compare performance by category, region, and month.
- Test the relationship between discount levels and profit.
- Build an interactive Excel dashboard and communicate evidence-based recommendations.

## Deliverables
1. Original source file in `data/raw_data.csv`.
2. Documented cleaned dataset in `data/cleaned_data.csv`.
3. Excel workbook in `excel/retail_analysis.xlsx`.
4. Dashboard image in `screenshots/dashboard.png`.
5. Executive summary in `report/executive_summary.pdf`.
6. Reproducible methodology and findings documented in this repository.

## KPI definitions
| KPI | Definition |
|---|---|
| Total Sales | Sum of Sales |
| Total Profit | Sum of Profit |
| Profit Margin | Total Profit divided by Total Sales |
| Distinct Orders | Count of unique Order ID values |
| Average Order Value | Total Sales divided by distinct Order ID count |

Use the exact field names and business definitions found in the selected dataset. Do not treat repeated Order IDs across product rows as duplicate transactions; one order can contain multiple line items.

## Analysis questions
- Which categories and sub-categories generate the most sales and profit?
- Which regions contribute most to sales and profit?
- Are high-discount transactions associated with weaker margins or losses?
- How do sales and profit change month by month?
- Are there segments with high sales but low or negative profit?

## Quality checks
- Confirm row count, column names, data types, and date range.
- Check missing values and exact duplicate rows.
- Validate numeric fields and date parsing.
- Preserve repeated order identifiers where they represent separate line items.
- Reconcile KPI totals between the cleaned data, PivotTables, and dashboard.
- Record all exclusions, assumptions, and transformations.

## Completion rule
Only publish numerical findings and recommendations after calculations have been performed and checked. Replace this plan with actual results, not estimates or invented figures.