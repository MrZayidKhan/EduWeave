from __future__ import annotations

from typing import Iterable

from sqlalchemy import case, func, select
from sqlalchemy.orm import Session, joinedload

from app.models import AttendanceRecord, AttendanceSession, Department, InternalMark, Section, Subject, User
from app.services.analytics import build_analytics


def _escape_pdf_text(text: str) -> str:
    return text.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')


def _wrap(text: str, width: int = 88) -> list[str]:
    words = text.split()
    if not words:
        return [""]
    lines: list[str] = []
    current = words[0]
    for word in words[1:]:
        if len(current) + 1 + len(word) <= width:
            current = f"{current} {word}"
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines


def build_pdf_bytes(title: str, lines: Iterable[str]) -> bytes:
    wrapped_lines: list[str] = []
    for line in lines:
        wrapped_lines.extend(_wrap(line))
    pages = [wrapped_lines[index:index + 42] for index in range(0, len(wrapped_lines), 42)] or [[""]]

    objects: list[bytes] = []

    def add_object(payload: str) -> int:
        objects.append(payload.encode("latin-1", errors="replace"))
        return len(objects)

    font_id = add_object("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    pages_root_id = len(objects) + len(pages) * 2 + 1
    page_ids: list[int] = []

    for page_index, page_lines in enumerate(pages, start=1):
        content_lines = [f"BT /F1 18 Tf 50 790 Td ({_escape_pdf_text(title)}) Tj ET"]
        content_lines.append(f"BT /F1 10 Tf 50 772 Td (Page {page_index} of {len(pages)}) Tj ET")
        y = 748
        for line in page_lines:
            content_lines.append(f"BT /F1 10 Tf 50 {y} Td ({_escape_pdf_text(line)}) Tj ET")
            y -= 16
        content_stream = "\n".join(content_lines)
        content_id = add_object(f"<< /Length {len(content_stream.encode('latin-1', errors='replace'))} >>\nstream\n{content_stream}\nendstream")
        page_id = add_object(f"<< /Type /Page /Parent {pages_root_id} 0 R /MediaBox [0 0 612 842] /Contents {content_id} 0 R /Resources << /Font << /F1 {font_id} 0 R >> >> >>")
        page_ids.append(page_id)

    kids = " ".join(f"{page_id} 0 R" for page_id in page_ids)
    add_object(f"<< /Type /Pages /Kids [{kids}] /Count {len(page_ids)} >>")
    catalog_id = add_object(f"<< /Type /Catalog /Pages {pages_root_id} 0 R >>")

    chunks = [b"%PDF-1.4\n"]
    offsets = [0]
    for index, payload in enumerate(objects, start=1):
        offsets.append(sum(len(chunk) for chunk in chunks))
        chunks.append(f"{index} 0 obj\n".encode("latin-1"))
        chunks.append(payload)
        chunks.append(b"\nendobj\n")
    xref_start = sum(len(chunk) for chunk in chunks)
    xref_lines = [f"0 {len(objects) + 1}", "0000000000 65535 f "]
    for offset in offsets[1:]:
        xref_lines.append(f"{offset:010d} 00000 n ")
    chunks.append(("xref\n" + "\n".join(xref_lines) + "\n").encode("latin-1"))
    chunks.append(f"trailer\n<< /Size {len(objects) + 1} /Root {catalog_id} 0 R >>\nstartxref\n{xref_start}\n%%EOF".encode("latin-1"))
    return b"".join(chunks)


def build_student_report_lines(db: Session, student: User) -> tuple[str, list[str]]:
    marks = list(
        db.scalars(
            select(InternalMark)
            .options(joinedload(InternalMark.subject))
            .where(InternalMark.student_id == student.id)
            .order_by(InternalMark.subject_id)
        )
    )
    attendance_rows = db.execute(
        select(
            Subject.code,
            Subject.name,
            func.sum(case((AttendanceRecord.status == "present", 1), else_=0)),
            func.count(AttendanceRecord.id),
        )
        .join(AttendanceSession, AttendanceSession.subject_id == Subject.id)
        .join(AttendanceRecord, AttendanceRecord.session_id == AttendanceSession.id)
        .where(AttendanceRecord.student_id == student.id)
        .group_by(Subject.code, Subject.name)
        .order_by(Subject.code)
    ).all()
    attendance_map = {row[0]: round((float(row[2] or 0) / float(row[3] or 1)) * 100, 2) if row[3] else 0 for row in attendance_rows}

    completed = [mark for mark in marks if mark.see is not None]
    total_credits = sum(mark.subject.credits for mark in completed)
    sgpa = round(sum((mark.final_total / 10) * mark.subject.credits for mark in completed) / total_credits, 2) if total_credits else 0
    cgpa = sgpa
    lines = [
        f"Student: {student.full_name}",
        f"Email: {student.email}",
        f"USN: {student.usn or 'N/A'}",
        f"Semester: {student.semester or 'N/A'}",
        "",
        "Subject-wise academic summary",
    ]
    for mark in marks:
        result = "PASS" if mark.is_pass else ("PENDING" if mark.see is None else "FAIL")
        lines.append(f"{mark.subject.code} | {mark.subject.name} | Internal {mark.internal_total}/50 | SEE {mark.see if mark.see is not None else 'Pending'} | Final {mark.final_total}/100 | Attendance {attendance_map.get(mark.subject.code, 0)}% | {result}")
    lines.extend([
        "",
        f"Eligible subjects: {sum(1 for mark in marks if mark.eligible_for_see)} / {len(marks)}",
        f"Passed subjects: {sum(1 for mark in marks if mark.is_pass)}",
        f"SGPA: {sgpa}",
        f"CGPA: {cgpa}",
    ])
    return f"EduWeave Student Report - {student.full_name}", lines


def build_admin_report_lines(
    db: Session,
    *,
    scope: str,
    department_id: int | None = None,
    section_id: int | None = None,
    faculty_id: int | None = None,
) -> tuple[str, list[str]]:
    analytics = build_analytics(db, department_id=department_id, section_id=section_id, faculty_id=faculty_id)
    title = "EduWeave Admin Report"
    scope_parts = [f"Scope: {scope.title()}"]
    if department_id:
        department = db.get(Department, department_id)
        if department:
            scope_parts.append(f"Department: {department.code} - {department.name}")
    if section_id:
        section = db.get(Section, section_id)
        if section:
            scope_parts.append(f"Section: {section.name}")
    if faculty_id:
        faculty = db.get(User, faculty_id)
        if faculty:
            scope_parts.append(f"Faculty: {faculty.full_name}")

    marks_stmt = select(InternalMark).options(joinedload(InternalMark.subject), joinedload(InternalMark.student), joinedload(InternalMark.faculty)).join(InternalMark.subject)
    if department_id is not None:
        marks_stmt = marks_stmt.where(Subject.department_id == department_id)
    if section_id is not None:
        marks_stmt = marks_stmt.where(InternalMark.section_id == section_id)
    if faculty_id is not None:
        marks_stmt = marks_stmt.where(InternalMark.faculty_id == faculty_id)
    marks = list(db.scalars(marks_stmt.order_by(InternalMark.student_id, InternalMark.subject_id)))

    lines = [
        *scope_parts,
        "",
        f"Students in scope: {analytics.total_students}",
        f"Pass records: {analytics.pass_count}",
        f"Fail records: {analytics.fail_count}",
        f"Average final marks: {analytics.average_final_marks}",
        f"Average internal total: {analytics.average_internal_total}",
        f"Average attendance: {analytics.average_attendance_percentage}%",
        "",
        "Top performers",
    ]
    for item in analytics.top_performers:
        lines.append(f"{item.name} | Avg final {item.primary_value} | Attendance {item.secondary_value}%")
    lines.extend(["", "Lowest performers"])
    for item in analytics.lowest_performers:
        lines.append(f"{item.name} | Avg final {item.primary_value} | Attendance {item.secondary_value}%")
    lines.extend(["", "Student performance summary"])
    for mark in marks[:60]:
        student_name = mark.student.full_name if mark.student else f"Student {mark.student_id}"
        subject_name = mark.subject.code if mark.subject else str(mark.subject_id)
        faculty_name = mark.faculty.full_name if mark.faculty else "Unassigned"
        result = "PASS" if mark.is_pass else ("PENDING" if mark.see is None else "FAIL")
        lines.append(f"{student_name} | {subject_name} | Internal {mark.internal_total} | Final {mark.final_total} | {result} | Faculty {faculty_name}")
    return title, lines


def build_filename(prefix: str, slug: str) -> str:
    safe = ''.join(ch.lower() if ch.isalnum() else '-' for ch in slug).strip('-')
    return f"{prefix}-{safe or 'report'}.pdf"
