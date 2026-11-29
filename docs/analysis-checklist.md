# Analysis & Dashboard Checklist

## Data preparation
- [x] Add source dataset and record URL, publisher, and access date.
- [x] Preserve the original file unchanged.
- [x] Profile rows, columns, data types, missing values, and date range.
- [x] Check exact duplicates and document removals (none removed).
- [x] Validate Sales, Profit, Quantity, and Discount.
- [x] Create documented derived fields.

## Excel workbook
- [x] `Raw_Data` contains source rows and fields.
- [x] `Cleaned_Data` contains documented transformations.
- [x] `Analysis` contains formula-backed supporting calculations.
- [x] `Dashboard` contains the finished dashboard.
- [x] Use refreshable Excel tables, clear number formats, and meaningful titles.
- [x] Source tables include Excel filter buttons. Native PivotTables and slicers are not used because the available workbook export path does not reliably preserve them.

## Dashboard components
- [x] KPI cards: Total Sales, Total Profit, Profit Margin, Distinct Orders, Average Order Value.
- [x] Monthly sales trend.
- [x] Profit by sub-category.
- [x] Profit by region.
- [x] Profit by discount band.
- [x] Clear labels, units, and date coverage.

## Business interpretation
- [x] Write five findings supported by calculated values.
- [x] Write three practical recommendations linked to the findings.
- [x] Note limitations and avoid claiming causation from association.
- [x] Reconcile dashboard KPIs to source calculations.

## Final publishing
- [x] Save workbook to `excel/retail_analysis.xlsx`.
- [x] Export dashboard to `screenshots/dashboard.png`.
- [x] Save executive summary to `report/executive_summary.pdf`.
- [x] Update README with actual findings.
- [x] Check repository links and deliverable paths.
