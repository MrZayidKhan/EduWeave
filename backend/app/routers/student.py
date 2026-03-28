from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.models import AttendanceRecord, AttendanceSession, InternalMark, Subject, User
from app.schemas.student import LowAttendanceItem, StudentAttendanceItem, StudentDashboardCard, StudentMarkItem
from app.services.reports import build_filename, build_pdf_bytes, build_student_report_lines


router = APIRouter(prefix="/student", tags=["student"])


LOW_ATTENDANCE_THRESHOLD = 75


def compute_attendance(db: Session, student_id: int):
    rows = db.execute(
        select(
            Subject.code,
            Subject.name,
            func.sum(case((AttendanceRecord.status == "present", 1), else_=0)),
            func.count(AttendanceRecord.id),
        )
        .join(AttendanceSession, AttendanceSession.subject_id == Subject.id)
        .join(AttendanceRecord, AttendanceRecord.session_id == AttendanceSession.id)
        .where(AttendanceRecord.student_id == student_id)
        .group_by(Subject.code, Subject.name)
    ).all()
    return [
        StudentAttendanceItem(
            subject_code=row[0],
            subject_name=row[1],
            attended_sessions=int(row[2] or 0),
            total_sessions=int(row[3] or 0),
            attendance_percentage=round((float(row[2] or 0) / float(row[3] or 1)) * 100, 2) if row[3] else 0,
        )
        for row in rows
    ]


@router.get("/dashboard", response_model=StudentDashboardCard)
def student_dashboard(
    db: Session = Depends(get_db),
    student: User = Depends(require_role("student")),
):
    marks = list(db.scalars(select(InternalMark).where(InternalMark.student_id == student.id)))
    attendance_items = compute_attendance(db, student.id)
    attendance_average = round(sum(item.attendance_percentage for item in attendance_items) / len(attendance_items), 2) if attendance_items else 0
    low_attendance_subjects = [
        LowAttendanceItem(subject_code=item.subject_code, subject_name=item.subject_name, attendance_percentage=item.attendance_percentage)
        for item in attendance_items
        if item.attendance_percentage < LOW_ATTENDANCE_THRESHOLD
    ]

    semester_marks = [m for m in marks if student.semester is None or m.subject.semester == student.semester]
    total_subjects = len(semester_marks)
    eligible_subjects = sum(1 for mark in semester_marks if mark.eligible_for_see)
    passed_subjects = sum(1 for mark in semester_marks if mark.is_pass)

    def calculate_gpa(mark_items: list[InternalMark]) -> float:
        completed = [mark for mark in mark_items if mark.see is not None]
        total_credits = sum(mark.subject.credits for mark in completed)
        if not total_credits:
            return 0
        points = sum((mark.final_total / 10) * mark.subject.credits for mark in completed)
        return round(points / total_credits, 2)

    sgpa = calculate_gpa(semester_marks)
    cgpa = calculate_gpa(marks)
    return StudentDashboardCard(
        attendance_percentage=attendance_average,
        eligible_subjects=eligible_subjects,
        total_subjects=total_subjects,
        passed_subjects=passed_subjects,
        sgpa=sgpa,
        cgpa=cgpa,
        has_low_attendance=bool(low_attendance_subjects) or attendance_average < LOW_ATTENDANCE_THRESHOLD,
        low_attendance_subjects=low_attendance_subjects,
    )


@router.get("/marks", response_model=list[StudentMarkItem])
def student_marks(
    db: Session = Depends(get_db),
    student: User = Depends(require_role("student")),
):
    marks = list(db.scalars(select(InternalMark).where(InternalMark.student_id == student.id)))
    return [
        StudentMarkItem(
            subject_code=mark.subject.code,
            subject_name=mark.subject.name,
            credits=mark.subject.credits,
            internal1=mark.internal1,
            internal2=mark.internal2,
            internal3=mark.internal3,
            raw_internal=mark.raw_internal,
            scaled_internal=mark.scaled_internal,
            aba=mark.aba,
            internal_total=mark.internal_total,
            eligible_for_see=mark.eligible_for_see,
            see=mark.see,
            see_scaled=mark.see_scaled,
            final_total=mark.final_total,
            result="PASS" if mark.is_pass else ("PENDING" if mark.see is None else "FAIL"),
        )
        for mark in marks
    ]


@router.get("/attendance", response_model=list[StudentAttendanceItem])
def student_attendance(
    db: Session = Depends(get_db),
    student: User = Depends(require_role("student")),
):
    return compute_attendance(db, student.id)


@router.get("/report")
def student_report(
    db: Session = Depends(get_db),
    student: User = Depends(require_role("student")),
):
    title, lines = build_student_report_lines(db, student)
    pdf_bytes = build_pdf_bytes(title, lines)
    filename = build_filename("student-report", student.full_name)
    headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
    return Response(content=pdf_bytes, media_type="application/pdf", headers=headers)
