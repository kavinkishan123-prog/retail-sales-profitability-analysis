# Excel Workbook

The completed workbook is `retail_analysis.xlsx`.

Recommended worksheet order:
1. `Raw_Data` — untouched source data.
2. `Cleaned_Data` — validated rows and documented helper columns.
3. `Analysis` — PivotTables, KPI calculations, and supporting tables.
4. `Dashboard` — final chart-led view.

Keep formulas readable, use consistent number formats, label units, and reconcile dashboard totals against the underlying analysis. The source tables have Excel filter controls. PivotTables and slicers are omitted because the workbook builder/export route does not reliably preserve them; the native charts remain tied to formula-backed analysis tables.
