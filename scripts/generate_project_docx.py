#!/usr/bin/env python3
"""Build the nine repository DOCX handbooks from their current Markdown sources."""
from datetime import datetime, timezone
from pathlib import Path
import re

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "docx"
SOURCES = [
    ("restaurant", "01-Restaurant-Website.docx", "Saffron Experience", "Restaurant Website"),
    ("real-estate", "02-Real-Estate-Website.docx", "Beyond Properties", "Real Estate Website"),
    ("ecommerce", "03-Ecommerce-Website.docx", "Urban Experience", "Ecommerce Website"),
    ("healthcare", "04-Healthcare-Website.docx", "Health Beyond Limits", "Healthcare Website"),
    ("education", "05-Education-Website.docx", "Future Campus", "Education Website"),
    ("hospitality", "06-Hospitality-Website.docx", "Escape the Ordinary", "Hospitality Website"),
    ("digital-agency", "07-Digital-Agency-Website.docx", "Creative Universe", "Digital Agency Website"),
    ("automotive", "08-Automotive-Showroom.docx", "AutoVerse", "Automotive Showroom"),
    ("architecture", "09-Architecture-Studio.docx", "Form & Space", "Architecture Studio"),
]
STATUS = {
    "restaurant": "Core guest/staff workflows built and tested; venue and launch setup remain.",
    "real-estate": "Core listing, inquiry and agent workflows built and tested; agency setup remains.",
    "ecommerce": "Core catalog, cart, stock and unpaid-order workflows built; merchant/payment setup remains.",
    "healthcare": "Local appointment core tested; verified clinic, privacy review and production session/notification setup remain.",
    "education": "Core admissions and role-scoped school workflows built; institutional launch setup remains.",
    "hospitality": "Core reservations and staff workflows built and tested; property and provider setup remain.",
    "digital-agency": "Core agency publishing and lead workflows built and tested; real content and provider setup remain.",
    "automotive": "Core showroom and dealer workflows built and tested; dealer inventory and launch setup remain.",
    "architecture": "Core studio archive and inquiry workflows built and tested; approved studio content and launch setup remain.",
}
CHAPTERS = [
    ("PROJECT_OVERVIEW.md", "Project Overview"),
    ("PRD.md", "Business Requirements and Product Plan"),
    ("SRS.md", "Software Requirements"),
    ("UI_UX_SPECIFICATION.md", "UI and UX Direction"),
    ("SYSTEM_ARCHITECTURE.md", "Technical Architecture"),
    ("DATABASE_DESIGN.md", "Database Overview"),
    ("API_DOCUMENTATION.md", "API Overview"),
    ("TESTING_STRATEGY.md", "Security and Testing"),
    ("DEPLOYMENT_GUIDE.md", "Deployment"),
    ("USER_GUIDE.md", "User Guide and Future Improvements"),
    ("VISUAL_DESIGN_REFERENCES.md", "Visual Design References"),
]

def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shade = OxmlElement("w:shd")
    shade.set(qn("w:fill"), fill)
    tc_pr.append(shade)

def page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run("PERSONAL PROJECTS  ·  ")
    run.font.size = Pt(8)
    run.font.color.rgb = RGBColor(95, 110, 101)
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    paragraph._p.append(fld)

def strip_inline(text):
    text = re.sub(r"!\[([^]]*)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"\[([^]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    return text.replace("~~", "")

def add_table(doc, lines):
    rows = []
    for line in lines:
        cells = [strip_inline(c.strip()) for c in line.strip().strip("|").split("|")]
        if cells and all(re.fullmatch(r"\s*:?-{3,}:?\s*", c) for c in cells):
            continue
        rows.append(cells)
    if not rows:
        return
    width = max(map(len, rows))
    table = doc.add_table(rows=0, cols=width)
    table.style = "Light Shading Accent 1"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for ri, row in enumerate(rows):
        cells = table.add_row().cells
        for ci in range(width):
            cell = cells[ci]
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            cell.text = row[ci] if ci < len(row) else ""
            for p in cell.paragraphs:
                p.paragraph_format.space_after = Pt(3)
                for run in p.runs:
                    run.font.size = Pt(8.5)
                    if ri == 0:
                        run.bold = True
                        run.font.color.rgb = RGBColor(255, 255, 255)
            if ri == 0:
                set_cell_shading(cell, "23483B")
    doc.add_paragraph().paragraph_format.space_after = Pt(2)

def render_markdown(doc, content):
    lines = content.splitlines()
    i = 0
    fenced = False
    code = []
    while i < len(lines):
        line = lines[i]
        if line.strip().startswith("```"):
            if fenced:
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Inches(.22)
                p.paragraph_format.space_after = Pt(7)
                p.paragraph_format.keep_together = True
                run = p.add_run("\n".join(code))
                run.font.name = "Consolas"
                run.font.size = Pt(8)
                run.font.color.rgb = RGBColor(57, 73, 64)
                code = []
                fenced = False
            else:
                fenced = True
                code = []
            i += 1
            continue
        if fenced:
            code.append(line)
            i += 1
            continue
        if not line.strip():
            i += 1
            continue
        if line.startswith("|"):
            table_lines = []
            while i < len(lines) and lines[i].startswith("|"):
                table_lines.append(lines[i]); i += 1
            add_table(doc, table_lines)
            continue
        heading = re.match(r"^(#{1,6})\s+(.+)$", line)
        if heading:
            level = min(len(heading.group(1)), 3)
            doc.add_heading(strip_inline(heading.group(2)), level=level)
            i += 1
            continue
        if re.match(r"^\s*[-*]\s+", line):
            p = doc.add_paragraph(style="List Bullet")
            p.add_run(strip_inline(re.sub(r"^\s*[-*]\s+", "", line)))
            i += 1
            continue
        if re.match(r"^\s*\d+[.)]\s+", line):
            p = doc.add_paragraph(style="List Number")
            p.add_run(strip_inline(re.sub(r"^\s*\d+[.)]\s+", "", line)))
            i += 1
            continue
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(6)
        p.add_run(strip_inline(line))
        i += 1

def make_handbook(slug, filename, brand, descriptor):
    folder = ROOT / "docs" / "projects" / slug
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(.72)
    section.bottom_margin = Inches(.72)
    section.left_margin = Inches(.78)
    section.right_margin = Inches(.78)
    normal = doc.styles["Normal"]
    normal.font.name = "Aptos"
    normal.font.size = Pt(10)
    normal.font.color.rgb = RGBColor(38, 47, 42)
    normal.paragraph_format.line_spacing = 1.12
    for name, size, color in [("Title", 34, "163F3A"), ("Heading 1", 23, "163F3A"), ("Heading 2", 15, "315F4A"), ("Heading 3", 11, "4E705E")]:
        style = doc.styles[name]
        style.font.name = "Aptos Display"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor.from_string(color)
    header = section.header.paragraphs[0]
    header.text = "PERSONAL PROJECTS  /  PRODUCT ENGINEERING HANDBOOK"
    header.runs[0].font.size = Pt(8)
    header.runs[0].font.color.rgb = RGBColor(93, 116, 102)
    page_number(section.footer.paragraphs[0])

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(110)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("PERSONAL PROJECTS  ·  PRODUCT SERIES")
    run.font.size = Pt(10); run.bold = True; run.font.color.rgb = RGBColor(82, 119, 97)
    p = doc.add_paragraph(style="Title"); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(22); p.add_run(brand)
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(descriptor.upper()); r.font.size = Pt(15); r.font.color.rgb = RGBColor(75, 98, 84)
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(24)
    r = p.add_run("PROJECT AND TECHNICAL HANDBOOK"); r.bold = True; r.font.size = Pt(11)
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(88)
    p.add_run("Prepared from the current product documentation\n").font.size = Pt(10)
    p.add_run(datetime.now(timezone.utc).strftime("%d %B %Y  ·  UTC")).font.size = Pt(9)
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(22)
    r = p.add_run("Living project documentation. Local implementation status and open launch requirements are described separately.")
    r.italic = True; r.font.size = Pt(9); r.font.color.rgb = RGBColor(89, 100, 93)
    doc.add_page_break()

    doc.add_heading("Handbook Contents", level=1)
    toc = doc.add_paragraph()
    fld = OxmlElement("w:fldSimple"); fld.set(qn("w:instr"), 'TOC \\o "1-2" \\h \\z \\u'); toc._p.append(fld)
    doc.add_paragraph("If the table of contents is blank in your reader, update fields to refresh it.")
    doc.add_heading("Implementation Status", level=2)
    doc.add_paragraph(STATUS[slug] + " This is not a claim of production deployment.")
    summary = doc.add_table(rows=0, cols=2)
    summary.style = "Light Shading Accent 1"
    summary.alignment = WD_TABLE_ALIGNMENT.CENTER
    for ri, (label, value) in enumerate([
        ("Project", brand),
        ("Business area", descriptor),
        ("Frontend", "Vite · HTML · CSS · vanilla JavaScript"),
        ("Backend and data", "NestJS · TypeScript · PostgreSQL · Prisma"),
        ("Verification tools", "Jest · Supertest · Playwright · axe"),
        ("Source documentation", "docs/projects/" + slug + "/"),
    ]):
        cells = summary.add_row().cells
        cells[0].text, cells[1].text = label, value
        set_cell_shading(cells[0], "E5EEE8")
        for cell in cells:
            for p in cell.paragraphs:
                p.paragraph_format.space_after = Pt(3)
                for run in p.runs:
                    run.font.size = Pt(8.5)
        for run in cells[0].paragraphs[0].runs:
            run.bold = True
    doc.add_page_break()

    for idx, (source, chapter) in enumerate(CHAPTERS):
        path = folder / source
        if not path.exists():
            raise FileNotFoundError(path)
        if idx:
            doc.add_page_break()
        doc.add_heading(chapter, level=1)
        content = path.read_text(encoding="utf-8")
        content = re.sub(r"^#\s+.*\n", "", content, count=1)
        render_markdown(doc, content)
    OUT.mkdir(parents=True, exist_ok=True)
    target = OUT / filename
    doc.save(target)
    return target

def main():
    for args in SOURCES:
        target = make_handbook(*args)
        print(f"Created {target.relative_to(ROOT)} ({target.stat().st_size:,} bytes)")

if __name__ == "__main__":
    main()
