# Data Dictionary & Field Notes

Confirmed against the 21-column Tableau Sample Superstore source file. The exact fields are listed below; `Row ID` is the unique line identifier and `Order ID` repeats when an order contains multiple product lines.

| Expected field | Meaning | Validation |
|---|---|---|
| Row ID / Order ID | Unique line identifier / order identifier | Row ID is unique; repeated Order IDs are valid |
| Order Date | Date the order was placed | Parse as a date; document date range |
| Ship Date | Date the order shipped | Check valid dates and chronology |
| Ship Mode | Shipping method | Standardise labels only when justified |
| Customer ID / Name | Customer identifier or name | Check missing values; protect personal data |
| Segment | Customer segment | Check category spelling and consistency |
| Country / Region / State / City | Geography | Standardise whitespace and labels |
| Product ID / Category / Sub-Category / Product Name | Product hierarchy | Check blanks and inconsistent labels |
| Sales | Revenue at line level | Numeric; inspect negative or zero values |
| Quantity | Units sold | Numeric; investigate unusual values |
| Discount | Discount rate or amount | Confirm units and valid range |
| Profit | Profit at line level | Numeric; retain negative values |

## Derived fields
- **Profit Margin %:** Profit / Sales. Handle zero sales safely; show blank or not applicable rather than dividing by zero.
- **Order Month:** month derived from Order Date, preferably stored as a true date key for chronological sorting.
- **Order Year:** year derived from Order Date.
- **Discount Band:** a documented grouping based on the source discount scale. Choose thresholds after inspecting actual values and state them in the workbook.

## Data handling rules
- Keep an untouched copy of the raw source.
- Never delete rows solely because Order ID repeats.
- Remove exact duplicate rows only after verifying they are accidental duplicates; record the count and rule.
- Do not silently replace missing Sales, Profit, or dates with zero.
- Keep negative profit values because they are meaningful business outcomes.
