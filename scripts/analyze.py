"""Clean and profile Tableau Sample Superstore for this portfolio project."""

from __future__ import annotations

import json
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw_data.csv"
CLEAN = ROOT / "data" / "cleaned_data.csv"
SUMMARY = ROOT / "data" / "analysis_summary.json"


def main() -> None:
    raw = pd.read_csv(RAW, encoding="cp1252")
    expected = {
        "Row ID", "Order ID", "Order Date", "Ship Date", "Ship Mode", "Customer ID",
        "Customer Name", "Segment", "Country", "City", "State", "Postal Code", "Region",
        "Product ID", "Category", "Sub-Category", "Product Name", "Sales", "Quantity",
        "Discount", "Profit",
    }
    if set(raw.columns) != expected:
        raise ValueError(f"Unexpected source columns: {list(raw.columns)}")

    df = raw.copy()
    text_columns = df.select_dtypes(include="str").columns
    for column in text_columns:
        df[column] = df[column].str.strip()
    for column in ("Order Date", "Ship Date"):
        df[column] = pd.to_datetime(df[column], format="mixed", errors="raise")
    for column in ("Sales", "Quantity", "Discount", "Profit"):
        df[column] = pd.to_numeric(df[column], errors="raise")

    exact_duplicates = int(df.duplicated().sum())
    if exact_duplicates:
        df = df.drop_duplicates().copy()
    df["Order Month"] = df["Order Date"].dt.to_period("M").dt.to_timestamp()
    df["Order Year"] = df["Order Date"].dt.year
    df["Profit Margin"] = df["Profit"].div(df["Sales"].where(df["Sales"].ne(0)))
    df["Discount Band"] = pd.cut(
        df["Discount"], bins=[-0.000001, 0, 0.2, 0.4, 1.000001],
        labels=["0%", "1-20%", "21-40%", ">40%"], include_lowest=True,
    ).astype("string")
    df["Order Month"] = df["Order Month"].dt.strftime("%Y-%m-%d")
    df["Order Date"] = df["Order Date"].dt.strftime("%Y-%m-%d")
    df["Ship Date"] = df["Ship Date"].dt.strftime("%Y-%m-%d")
    df.to_csv(CLEAN, index=False, float_format="%.4f")

    # Re-read numeric/date source columns as typed values for independently repeatable summaries.
    typed = pd.read_csv(RAW, encoding="cp1252", parse_dates=["Order Date", "Ship Date"])
    metrics = {
        "rows_raw": int(len(raw)), "rows_cleaned": int(len(df)), "columns": int(len(raw.columns)),
        "exact_duplicates_removed": exact_duplicates,
        "missing_by_column": {k: int(v) for k, v in raw.isna().sum().items() if v},
        "date_min": typed["Order Date"].min().strftime("%Y-%m-%d"),
        "date_max": typed["Order Date"].max().strftime("%Y-%m-%d"),
        "total_sales": float(typed["Sales"].sum()),
        "total_profit": float(typed["Profit"].sum()),
        "profit_margin": float(typed["Profit"].sum() / typed["Sales"].sum()),
        "distinct_orders": int(typed["Order ID"].nunique()),
        "average_order_value": float(typed["Sales"].sum() / typed["Order ID"].nunique()),
        "negative_profit_rows": int(typed["Profit"].lt(0).sum()),
        "zero_sales_rows": int(typed["Sales"].eq(0).sum()),
        "negative_sales_rows": int(typed["Sales"].lt(0).sum()),
        "nonpositive_quantity_rows": int(typed["Quantity"].le(0).sum()),
        "invalid_discount_rows": int((~typed["Discount"].between(0, 1)).sum()),
        "ship_before_order_rows": int((typed["Ship Date"] < typed["Order Date"]).sum()),
        "duplicate_row_id_count": int(typed["Row ID"].duplicated().sum()),
        "order_ids_with_multiple_lines": int((typed.groupby("Order ID").size() > 1).sum()),
        "discount_values": sorted(float(x) for x in typed["Discount"].dropna().unique()),
        "category": typed.groupby("Category", observed=True).agg(Sales=("Sales", "sum"), Profit=("Profit", "sum"), Rows=("Row ID", "count")).reset_index().to_dict(orient="records"),
        "subcategory": typed.groupby("Sub-Category", observed=True).agg(Sales=("Sales", "sum"), Profit=("Profit", "sum"), Rows=("Row ID", "count")).sort_values("Profit").reset_index().to_dict(orient="records"),
        "region": typed.groupby("Region", observed=True).agg(Sales=("Sales", "sum"), Profit=("Profit", "sum"), Rows=("Row ID", "count")).reset_index().to_dict(orient="records"),
        "yearly": typed.assign(Year=typed["Order Date"].dt.year).groupby("Year").agg(Sales=("Sales", "sum"), Profit=("Profit", "sum")).reset_index().to_dict(orient="records"),
        "discount_band": df.groupby("Discount Band", observed=True).agg(Sales=("Sales", "sum"), Profit=("Profit", "sum"), Rows=("Row ID", "count"), Avg_Discount=("Discount", "mean")).reset_index().to_dict(orient="records"),
        "monthly": typed.assign(Month=typed["Order Date"].dt.to_period("M").dt.to_timestamp()).groupby("Month").agg(Sales=("Sales", "sum"), Profit=("Profit", "sum")).reset_index().assign(Month=lambda x: x["Month"].dt.strftime("%Y-%m")).to_dict(orient="records"),
        "correlation_discount_profit": float(typed[["Discount", "Profit"]].corr().iloc[0, 1]),
        "correlation_discount_margin": float(df[["Discount", "Profit Margin"]].corr().iloc[0, 1]),
    }
    SUMMARY.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
