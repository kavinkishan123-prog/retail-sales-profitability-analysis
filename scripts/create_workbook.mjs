import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const readText = (p) => fs.readFile(new URL(p, import.meta.url), "utf8");
const cleanCsv = await readText("../data/cleaned_data.csv");
const summary = JSON.parse(await readText("../data/analysis_summary.json"));
const rawBytes = await fs.readFile(new URL("../data/raw_data.csv", import.meta.url));
const rawCsv = new TextDecoder("windows-1252").decode(rawBytes);

const wb = Workbook.create();
const rawBook = await Workbook.fromCSV(rawCsv, { sheetName: "Raw_Data" });
const cleanBook = await Workbook.fromCSV(cleanCsv, { sheetName: "Cleaned_Data" });
const raw = wb.worksheets.add("Raw_Data");
const clean = wb.worksheets.add("Cleaned_Data");
const analysis = wb.worksheets.add("Analysis");
const dash = wb.worksheets.add("Dashboard");

const rawValues = rawBook.worksheets.getItem("Raw_Data").getUsedRange().values;
const cleanValues = cleanBook.worksheets.getItem("Cleaned_Data").getUsedRange().values;
const cleanHeaders = cleanValues[0];
const rowCount = cleanValues.length - 1;
const lastRow = rowCount + 1;
const col = (name) => {
  let n = cleanHeaders.indexOf(name) + 1;
  let result = "";
  while (n) { const rem = (n - 1) % 26; result = String.fromCharCode(65 + rem) + result; n = Math.floor((n - 1) / 26); }
  return result;
};
const asDate = (value) => {
  if (!value) return null;
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const parsedClean = cleanValues.map((row, ri) => {
  if (!ri) return row;
  return row.map((v, ci) => {
    const name = cleanHeaders[ci];
    if (name === "Order Date" || name === "Ship Date" || name === "Order Month") return asDate(v);
    if (["Row ID", "Order Year"].includes(name)) return Number(v);
    if (["Sales", "Quantity", "Discount", "Profit", "Profit Margin"].includes(name)) return v === "" ? null : Number(v);
    return v;
  });
});
raw.getRangeByIndexes(0, 0, rawValues.length, rawValues[0].length).values = rawValues;
clean.getRangeByIndexes(0, 0, parsedClean.length, parsedClean[0].length).values = parsedClean;

for (const sheet of [raw, clean]) {
  sheet.showGridLines = false;
  sheet.freezePanes.freezeRows(1);
  sheet.getRange("A1:AZ1").format = {
    fill: "#17324D",
    font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" },
    wrapText: true,
    verticalAlignment: "center",
  };
  sheet.getRange("A1:AZ1").format.rowHeight = 30;
}
const rawEnd = rawValues[0].length;
const colName = (n) => { let r=""; while(n){const m=(n-1)%26;r=String.fromCharCode(65+m)+r;n=Math.floor((n-1)/26);}return r; };
const rawTable = raw.tables.add(`A1:${colName(rawEnd)}${rawValues.length}`, true, "RawDataTable");
rawTable.style = "TableStyleMedium2";
rawTable.showFilterButton = true;
const cleanTable = clean.tables.add(`A1:${colName(parsedClean[0].length)}${parsedClean.length}`, true, "CleanedDataTable");
cleanTable.style = "TableStyleMedium2";
cleanTable.showFilterButton = true;
raw.getRange("A:AZ").format.columnWidth = 15;
raw.getRange("Q:Q").format.columnWidth = 42;
raw.getRange("B:B").format.columnWidth = 18;
clean.getRange("A:AZ").format.columnWidth = 15;
clean.getRange("Q:Q").format.columnWidth = 42;
clean.getRange("B:B").format.columnWidth = 18;
for (const name of ["Order Date", "Ship Date", "Order Month"]) clean.getRange(`${col(name)}2:${col(name)}${lastRow}`).format.numberFormat = "yyyy-mm-dd";
clean.getRange(`${col("Sales")}2:${col("Sales")}${lastRow}`).format.numberFormat = "$#,##0.00;[Red]-$#,##0.00";
clean.getRange(`${col("Profit")}2:${col("Profit")}${lastRow}`).format.numberFormat = "$#,##0.00;[Red]-$#,##0.00";
clean.getRange(`${col("Discount")}2:${col("Discount")}${lastRow}`).format.numberFormat = "0%";
clean.getRange(`${col("Profit Margin")}2:${col("Profit Margin")}${lastRow}`).format.numberFormat = "0.0%;[Red]-0.0%";

for (const sheet of [analysis, dash]) sheet.showGridLines = false;
analysis.tabColor = "#168B8C";
dash.tabColor = "#E59D36";
analysis.getRange("A1:Q1").merge();
analysis.getRange("A1").values = [["Retail Sales & Profitability | Analysis"]];
analysis.getRange("A1:Q1").format = { fill: "#17324D", font: { name: "Aptos Display", size: 18, bold: true, color: "#FFFFFF" }, verticalAlignment: "center" };
analysis.getRange("A2:Q2").merge();
analysis.getRange("A2").values = [[`Source: Tableau Sample Superstore; ${summary.rows_cleaned.toLocaleString()} order lines; ${summary.date_min} to ${summary.date_max}. Source details in docs/analysis-methodology.md.`]];
analysis.getRange("A2:Q2").format = { font: { name: "Aptos", size: 10, color: "#526579" }, wrapText: true };
analysis.getRange("A4:J4").values = [["Total Sales", "", "Total Profit", "", "Profit Margin", "", "Distinct Orders", "", "Average Order Value", ""]];
analysis.getRange("A5").formulas = [[`=SUM(Cleaned_Data!$${col("Sales")}$2:$${col("Sales")}$${lastRow})`]];
analysis.getRange("C5").formulas = [[`=SUM(Cleaned_Data!$${col("Profit")}$2:$${col("Profit")}$${lastRow})`]];
analysis.getRange("E5").formulas = [["=C5/A5"]];
const orders = [...new Set(cleanValues.slice(1).map((r) => r[1]))].sort();
analysis.getRangeByIndexes(1, 15, orders.length, 1).values = orders.map((x) => [x]);
analysis.getRange("G5").formulas = [[`=COUNTA(P2:P${orders.length + 1})`]];
analysis.getRange("I5").formulas = [["=A5/G5"]];
analysis.getRange("A4:J4").format = { fill: "#DDE9F2", font: { name: "Aptos", size: 10, bold: true, color: "#17324D" }, horizontalAlignment: "center", wrapText: true };
analysis.getRange("A5:J5").format = { fill: "#F3F7FA", font: { name: "Aptos Display", size: 15, bold: true, color: "#17324D" }, horizontalAlignment: "center" };
analysis.getRange("A5:J5").format.numberFormat = "$#,##0.00;[Red]-$#,##0.00";
analysis.getRange("E5").format.numberFormat = "0.0%";
analysis.getRange("G5").format.numberFormat = "#,##0";

analysis.getRange("A9:D9").values = [["Category", "Sales", "Profit", "Profit Margin"]];
analysis.getRange("A10:A12").values = summary.category.map((x) => [x.Category]);
for (let r = 10; r <= 12; r++) {
  analysis.getRange(`B${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Category")}$2:$${col("Category")}$${lastRow},A${r},Cleaned_Data!$${col("Sales")}$2:$${col("Sales")}$${lastRow})`]];
  analysis.getRange(`C${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Category")}$2:$${col("Category")}$${lastRow},A${r},Cleaned_Data!$${col("Profit")}$2:$${col("Profit")}$${lastRow})`]];
  analysis.getRange(`D${r}`).formulas = [[`=C${r}/B${r}`]];
}
analysis.getRange("F9:I9").values = [["Region", "Sales", "Profit", "Profit Margin"]];
analysis.getRange("F10:F13").values = summary.region.map((x) => [x.Region]);
for (let r = 10; r <= 13; r++) {
  analysis.getRange(`G${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Region")}$2:$${col("Region")}$${lastRow},F${r},Cleaned_Data!$${col("Sales")}$2:$${col("Sales")}$${lastRow})`]];
  analysis.getRange(`H${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Region")}$2:$${col("Region")}$${lastRow},F${r},Cleaned_Data!$${col("Profit")}$2:$${col("Profit")}$${lastRow})`]];
  analysis.getRange(`I${r}`).formulas = [[`=H${r}/G${r}`]];
}
analysis.getRange("A17:E17").values = [["Discount Band", "Line Items", "Sales", "Profit", "Average Discount"]];
analysis.getRange("A18:A21").values = summary.discount_band.map((x) => [x["Discount Band"]]);
for (let r = 18; r <= 21; r++) {
  analysis.getRange(`B${r}`).formulas = [[`=COUNTIF(Cleaned_Data!$${col("Discount Band")}$2:$${col("Discount Band")}$${lastRow},"="&A${r})`]];
  analysis.getRange(`C${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Discount Band")}$2:$${col("Discount Band")}$${lastRow},"="&A${r},Cleaned_Data!$${col("Sales")}$2:$${col("Sales")}$${lastRow})`]];
  analysis.getRange(`D${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Discount Band")}$2:$${col("Discount Band")}$${lastRow},"="&A${r},Cleaned_Data!$${col("Profit")}$2:$${col("Profit")}$${lastRow})`]];
  analysis.getRange(`E${r}`).formulas = [[`=AVERAGEIF(Cleaned_Data!$${col("Discount Band")}$2:$${col("Discount Band")}$${lastRow},"="&A${r},Cleaned_Data!$${col("Discount")}$2:$${col("Discount")}$${lastRow})`]];
}
analysis.getRange("G17:J17").values = [["Sub-Category", "Sales", "Profit", "Profit Margin"]];
analysis.getRange("G18:G34").values = summary.subcategory.map((x) => [x["Sub-Category"]]);
for (let r = 18; r <= 34; r++) {
  analysis.getRange(`H${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Sub-Category")}$2:$${col("Sub-Category")}$${lastRow},G${r},Cleaned_Data!$${col("Sales")}$2:$${col("Sales")}$${lastRow})`]];
  analysis.getRange(`I${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Sub-Category")}$2:$${col("Sub-Category")}$${lastRow},G${r},Cleaned_Data!$${col("Profit")}$2:$${col("Profit")}$${lastRow})`]];
  analysis.getRange(`J${r}`).formulas = [[`=I${r}/H${r}`]];
}
analysis.getRange("L9:N9").values = [["Order Month", "Sales", "Profit"]];
const monthly = summary.monthly;
analysis.getRange(`L10:L${9 + monthly.length}`).values = monthly.map((x) => [new Date(`${x.Month}-01T00:00:00Z`)]);
analysis.getRange("O9:O57").values = [["Month"], ...monthly.map((x) => [x.Month])];
for (let r = 10; r < 10 + monthly.length; r++) {
  analysis.getRange(`M${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Order Month")}$2:$${col("Order Month")}$${lastRow},L${r},Cleaned_Data!$${col("Sales")}$2:$${col("Sales")}$${lastRow})`]];
  analysis.getRange(`N${r}`).formulas = [[`=SUMIF(Cleaned_Data!$${col("Order Month")}$2:$${col("Order Month")}$${lastRow},L${r},Cleaned_Data!$${col("Profit")}$2:$${col("Profit")}$${lastRow})`]];
}
analysis.getRange("L10:L57").format.numberFormat = "mmm yyyy";

const headerRanges = ["A9:D9", "F9:I9", "A17:E17", "G17:J17", "L9:N9"];
for (const range of headerRanges) analysis.getRange(range).format = { fill: "#168B8C", font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" }, wrapText: true };
analysis.getRange("B10:C12").format.numberFormat = "$#,##0.00;[Red]-$#,##0.00";
analysis.getRange("D10:D12").format.numberFormat = "0.0%";
analysis.getRange("G10:H13").format.numberFormat = "$#,##0.00;[Red]-$#,##0.00";
analysis.getRange("I10:I13").format.numberFormat = "0.0%";
analysis.getRange("C18:D21").format.numberFormat = "$#,##0.00;[Red]-$#,##0.00";
analysis.getRange("E18:E21").format.numberFormat = "0%";
analysis.getRange("H18:I34").format.numberFormat = "$#,##0.00;[Red]-$#,##0.00";
analysis.getRange("J18:J34").format.numberFormat = "0.0%";
analysis.getRange("M10:N57").format.numberFormat = "$#,##0.00;[Red]-$#,##0.00";
analysis.getRange("A1:Q60").format.font = { name: "Aptos", size: 10 };
analysis.getRange("A1:Q1").format.font = { name: "Aptos Display", size: 18, bold: true, color: "#FFFFFF" };
analysis.getRange("A:Q").format.columnWidth = 14;
analysis.getRange("A:A").format.columnWidth = 18;
analysis.getRange("F:F").format.columnWidth = 19;
analysis.getRange("G:G").format.columnWidth = 19;
analysis.getRange("L:L").format.columnWidth = 15;
analysis.freezePanes.freezeRows(3);

dash.getRange("A1:N1").merge();
dash.getRange("A1").values = [["RETAIL SALES & PROFITABILITY"]];
dash.getRange("A1:N1").format = { fill: "#17324D", font: { name: "Aptos Display", size: 22, bold: true, color: "#FFFFFF" }, verticalAlignment: "center" };
dash.getRange("A2:N2").merge();
dash.getRange("A2").values = [[`Tableau Sample Superstore | ${summary.date_min} to ${summary.date_max} | 9,994 order lines`]];
dash.getRange("A2:N2").format = { font: { name: "Aptos", size: 10, color: "#526579" } };
dash.getRange("A4:J4").values = [["TOTAL SALES", "", "TOTAL PROFIT", "", "PROFIT MARGIN", "", "DISTINCT ORDERS", "", "AVERAGE ORDER VALUE", ""]];
dash.getRange("A5").formulas = [["=Analysis!A5"]];
dash.getRange("C5").formulas = [["=Analysis!C5"]];
dash.getRange("E5").formulas = [["=Analysis!E5"]];
dash.getRange("G5").formulas = [["=Analysis!G5"]];
dash.getRange("I5").formulas = [["=Analysis!I5"]];
dash.getRange("A4:J4").format = { fill: "#DDE9F2", font: { name: "Aptos", size: 9, bold: true, color: "#17324D" }, horizontalAlignment: "center", wrapText: true };
dash.getRange("A5:J5").format = { fill: "#F3F7FA", font: { name: "Aptos Display", size: 16, bold: true, color: "#17324D" }, horizontalAlignment: "center" };
dash.getRange("A5:D5").format.numberFormat = "$#,##0;[Red]-$#,##0";
dash.getRange("E5").format.numberFormat = "0.0%";
dash.getRange("G5").format.numberFormat = "#,##0";
dash.getRange("I5").format.numberFormat = "$#,##0";
dash.getRange("A7:N7").merge();
dash.getRange("A7").values = [["Sales rose each year, while discount-heavy transactions account for a disproportionate share of losses. See Analysis for the calculations and supporting tables."]];
dash.getRange("A7:N7").format = { font: { name: "Aptos", size: 10, color: "#17324D", italic: true }, wrapText: true };

const salesChart = dash.charts.add("line", [analysis.getRange("O9:O57"), analysis.getRange("M9:M57")]);
salesChart.title = "Monthly Sales (USD)";
salesChart.hasLegend = false;
salesChart.xAxis = { axisType: "textAxis", textStyle: { typeface: "Aptos", fontSize: 8 } };
salesChart.yAxis = { numberFormatCode: "$#,##0", numberFormatSourceLinked: false, textStyle: { typeface: "Aptos" } };
salesChart.setPosition("A9", "H25");
const regionChart = dash.charts.add("bar", [analysis.getRange("F9:F13"), analysis.getRange("H9:H13")]);
regionChart.title = "Profit by Region (USD)";
regionChart.hasLegend = false;
regionChart.xAxis = { axisType: "textAxis", textStyle: { typeface: "Aptos", fontSize: 9 } };
regionChart.yAxis = { numberFormatCode: "$#,##0", numberFormatSourceLinked: false, textStyle: { typeface: "Aptos" } };
regionChart.setPosition("I9", "N25");
const discountChart = dash.charts.add("bar", [analysis.getRange("A17:A21"), analysis.getRange("D17:D21")]);
discountChart.title = "Profit by Discount Band (USD)";
discountChart.hasLegend = false;
discountChart.xAxis = { axisType: "textAxis", textStyle: { typeface: "Aptos", fontSize: 9 } };
discountChart.yAxis = { numberFormatCode: "$#,##0", numberFormatSourceLinked: false, textStyle: { typeface: "Aptos" } };
discountChart.setPosition("A27", "H43");
const subChart = dash.charts.add("bar", [analysis.getRange("G17:G34"), analysis.getRange("I17:I34")]);
subChart.title = "Profit by Sub-Category (USD)";
subChart.hasLegend = false;
subChart.xAxis = { axisType: "textAxis", textStyle: { typeface: "Aptos", fontSize: 8 } };
subChart.yAxis = { numberFormatCode: "$#,##0", numberFormatSourceLinked: false, textStyle: { typeface: "Aptos" } };
subChart.setPosition("I27", "N49");
dash.getRange("A51:N52").merge();
dash.getRange("A51").values = [["Explore individual transactions with the filter controls on the Cleaned_Data table. Results describe this fictional sample dataset; discounts and profit are associated, and the analysis does not establish causation."]];
dash.getRange("A51:N52").format = { fill: "#F3F7FA", font: { name: "Aptos", size: 9, color: "#526579" }, wrapText: true, verticalAlignment: "center" };
dash.getRange("A:N").format.columnWidth = 12;
dash.getRange("A1:N1").format.rowHeight = 36;
dash.freezePanes.freezeRows(2);

wb.recalculate();
const outDir = new URL("../excel/", import.meta.url);
const dashboardDir = new URL("../screenshots/", import.meta.url);
await fs.mkdir(outDir, { recursive: true });
const preview = await wb.render({ sheetName: "Dashboard", range: "A1:N52", scale: 1, format: "png" });
await fs.writeFile(new URL("dashboard.png", dashboardDir), new Uint8Array(await preview.arrayBuffer()));
const output = await SpreadsheetFile.exportXlsx(wb);
await output.save(fileURLToPath(new URL("retail_analysis.xlsx", outDir)));
console.log(JSON.stringify({dashboardKpis: dash.getRange("A5:I5").values, analysisKpis: analysis.getRange("A5:I5").values, rowCount, charts: dash.charts.items.length}));
