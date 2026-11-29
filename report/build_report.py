"""Build the executive summary PDF from verified analysis outputs."""
import json
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parents[1]
D = json.loads((ROOT / "data" / "analysis_summary.json").read_text(encoding="utf-8"))
OUT = ROOT / "report" / "executive_summary.pdf"
NAVY, TEAL = colors.HexColor("#17324D"), colors.HexColor("#168B8C")
PALE, MUTED = colors.HexColor("#F3F7FA"), colors.HexColor("#526579")
money = lambda n: f"${n:,.0f}"
pct = lambda n: f"{n:.1%}"

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#DDE9F2"))
    canvas.line(18*mm, 15*mm, 192*mm, 15*mm)
    canvas.setFont("Helvetica", 8); canvas.setFillColor(MUTED)
    canvas.drawString(18*mm, 10*mm, "Retail Sales & Profitability | Tableau Sample Superstore")
    canvas.drawRightString(192*mm, 10*mm, str(doc.page)); canvas.restoreState()

S = getSampleStyleSheet()
S.add(ParagraphStyle(name="Hero2", parent=S["Title"], fontName="Helvetica-Bold", fontSize=20, leading=23, textColor=NAVY, alignment=TA_LEFT, spaceAfter=3*mm))
S.add(ParagraphStyle(name="Sub2", parent=S["Normal"], fontSize=9, leading=12, textColor=MUTED, spaceAfter=4*mm))
S.add(ParagraphStyle(name="Section2", parent=S["Heading2"], fontSize=11, leading=13, textColor=TEAL, spaceBefore=2.5*mm, spaceAfter=1.3*mm))
S.add(ParagraphStyle(name="Body2", parent=S["BodyText"], fontSize=8.5, leading=11, textColor=NAVY, spaceAfter=1.4*mm))
S.add(ParagraphStyle(name="Fine2", parent=S["BodyText"], fontSize=7.5, leading=9, textColor=MUTED))
S.add(ParagraphStyle(name="MetricLabel2", parent=S["Normal"], fontSize=6.8, leading=8, textColor=MUTED))
S.add(ParagraphStyle(name="Metric2", parent=S["Normal"], fontName="Helvetica-Bold", fontSize=12, leading=14, textColor=NAVY))

doc = SimpleDocTemplate(str(OUT), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=13*mm, bottomMargin=20*mm, title="Retail Sales & Profitability - Executive Summary", author="Kavin Kishan S")
story = [Paragraph("Retail Sales &amp; Profitability", S["Hero2"]), Paragraph(f"Executive summary | Tableau Sample Superstore | {D['date_min']} to {D['date_max']}", S["Sub2"])]
metrics = [("TOTAL SALES", money(D["total_sales"])), ("TOTAL PROFIT", money(D["total_profit"])), ("PROFIT MARGIN", pct(D["profit_margin"])), ("ORDERS", f"{D['distinct_orders']:,}"), ("AVG ORDER VALUE", money(D["average_order_value"]))]
cards = Table([[ [Paragraph(a,S["MetricLabel2"]),Paragraph(b,S["Metric2"])] for a,b in metrics ]], colWidths=[35*mm]*5, rowHeights=[17*mm])
cards.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),PALE),("BOX",(0,0),(-1,-1),.4,colors.HexColor("#DDE9F2")),("INNERGRID",(0,0),(-1,-1),.4,colors.HexColor("#DDE9F2")),("VALIGN",(0,0),(-1,-1),"MIDDLE"),("LEFTPADDING",(0,0),(-1,-1),6)]))
story += [cards, Spacer(1,3*mm)]
C={x["Category"]:x for x in D["category"]}; R={x["Region"]:x for x in D["region"]}; T={x["Sub-Category"]:x for x in D["subcategory"]}; B={x["Discount Band"]:x for x in D["discount_band"]}
findings = [
 f"<b>Technology led profit.</b> It generated {money(C['Technology']['Profit'])}, {pct(C['Technology']['Profit']/D['total_profit'])} of total profit, on {money(C['Technology']['Sales'])} in sales.",
 f"<b>Furniture returns were thin.</b> It earned {money(C['Furniture']['Profit'])} on {money(C['Furniture']['Sales'])} in sales, a {pct(C['Furniture']['Profit']/C['Furniture']['Sales'])} margin.",
 f"<b>Losses cluster in Tables and Bookcases.</b> Their combined profit was {money(T['Tables']['Profit']+T['Bookcases']['Profit'])}; Tables alone lost {money(abs(T['Tables']['Profit']))}.",
 f"<b>High discounts were unprofitable overall.</b> The above-40% band lost {money(abs(B['>40%']['Profit']))} across {B['>40%']['Rows']:,} lines, on {pct(B['>40%']['Sales']/D['total_sales'])} of sales.",
 f"<b>Regional returns varied.</b> West led sales ({money(R['West']['Sales'])}) and profit ({money(R['West']['Profit'])}); Central's margin was lowest at {pct(R['Central']['Profit']/R['Central']['Sales'])}.",
]
story.append(Paragraph("What the data says", S["Section2"]))
story.extend(Paragraph("• "+x,S["Body2"]) for x in findings)
annual = {int(x["Year"]): x for x in D["yearly"]}
story.append(Paragraph(f"Annual sales dipped from {money(annual[2014]['Sales'])} in 2014 to {money(annual[2015]['Sales'])} in 2015, then increased in each of the next two years, reaching {money(annual[2017]['Sales'])} in 2017. Profit also rose each year after 2014. This is a sample-period pattern, not a forecast.", S["Body2"]))
story.append(Paragraph("Recommended actions", S["Section2"]))
for item in [
 "Review discount approvals and floor-price rules for high-discount transactions, especially in Tables and Bookcases; validate changes with a controlled test.",
 "Assess Furniture assortment, sourcing cost, and promotion economics before increasing volume incentives.",
 "Investigate the product and customer mix behind Technology and West's stronger profit before reallocating spend.",
]: story.append(Paragraph("• "+item,S["Body2"]))
story.append(Paragraph("Method and limitations", S["Section2"]))
story.append(Paragraph(f"The analysis covers {D['rows_cleaned']:,} order lines and {D['distinct_orders']:,} orders. The source had no missing values or exact duplicate rows; repeated Order IDs were retained. Profit margin is total profit divided by sales. Discount and profit move together in this dataset, but association does not establish causation. Tableau describes Sample Superstore as a fictional retailer; the results are not representative of a real company. See the repository methodology for source and cleaning details.", S["Fine2"]))
story += [PageBreak(), Paragraph("Dashboard",S["Hero2"]), Paragraph("Sales trend and profit comparisons by region, discount band, and sub-category.",S["Sub2"])]
img=Image(str(ROOT/"screenshots"/"dashboard.png")); scale=min(174*mm/img.imageWidth,220*mm/img.imageHeight); img.drawWidth*=scale; img.drawHeight*=scale
story += [img,Spacer(1,2*mm),Paragraph("Source: Tableau Public Sample Data - Superstore Sales. Workbook and methodology include supporting calculations and data-quality checks.",S["Fine2"])]
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(OUT)
