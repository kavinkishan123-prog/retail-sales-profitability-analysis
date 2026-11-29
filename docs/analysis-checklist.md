# Analysis & Dashboard Checklist

## Data preparation
- [ ] Add source dataset and record its URL, publisher, and access date.
- [ ] Preserve the original file unchanged.
- [ ] Profile rows, columns, data types, missing values, and date range.
- [ ] Check exact duplicates and document any removals.
- [ ] Validate Sales, Profit, Quantity, and Discount.
- [ ] Create documented derived fields.

## Excel workbook
- [ ] `Raw_Data` sheet contains the source data unchanged.
- [ ] `Cleaned_Data` sheet contains documented transformations.
- [ ] `Analysis` sheet contains PivotTables and supporting calculations.
- [ ] `Dashboard` sheet contains the final dashboard.
- [ ] Add refreshable tables, clear number formats, and meaningful titles.
- [ ] Add slicers for Region, Category, and Year if supported by the workbook structure.

## Dashboard components
- [ ] KPI cards: Total Sales, Total Profit, Profit Margin, Distinct Orders, Average Order Value.
- [ ] Monthly sales trend.
- [ ] Profit by category or sub-category.
- [ ] Sales or profit by region.
- [ ] Discount versus profitability view.
- [ ] Slicers and clear labels, units, and date coverage.

## Business interpretation
- [ ] Write five insights supported by calculated values.
- [ ] Write three practical recommendations linked to those insights.
- [ ] Note limitations and avoid claiming causation from simple correlations.
- [ ] Reconcile dashboard values with source calculations.

## Final publishing
- [ ] Save workbook to `excel/retail_analysis.xlsx`.
- [ ] Export dashboard to `screenshots/dashboard.png`.
- [ ] Save concise executive summary to `report/executive_summary.pdf`.
- [ ] Update README status and add actual findings.
- [ ] Check that all repository links work.