from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from app.models import AttendanceRecord, AttendanceSession, InternalMark, Subject
from app.schemas.analytics import AnalyticsSummary, TrendPoint


def build_analytics(db: Session, *, department_id: int | None = None, section_id: int | None = None) -> AnalyticsSummary:
    marks_stmt = select(InternalMark).join(InternalMark.subject)
    attendance_stmt = (
        select(
            AttendanceSession.date,
            func.avg(case((AttendanceRecord.status == "present", 100.0), else_=0.0)).label("attendance_average"),
        )
        .join(AttendanceRecord, AttendanceRecord.session_id == AttendanceSession.id)
    )
    subject_average_stmt = (
        select(Subject.name, func.avg(InternalMark.final_total))
        .join(InternalMark, InternalMark.subject_id == Subject.id)
    )

    if department_id is not None:
        marks_stmt = marks_stmt.where(Subject.department_id == department_id)
        attendance_stmt = attendance_stmt.join(AttendanceSession.subject).where(Subject.department_id == department_id)
        subject_average_stmt = subject_average_stmt.where(Subject.department_id == department_id)
    if section_id is not None:
        marks_stmt = marks_stmt.where(InternalMark.section_id == section_id)
        attendance_stmt = attendance_stmt.where(AttendanceSession.section_id == section_id)
        subject_average_stmt = subject_average_stmt.where(InternalMark.section_id == section_id)

    marks = list(db.scalars(marks_stmt))
    total_students = len({mark.student_id for mark in marks})
    completed = [mark for mark in marks if mark.see is not None]
    pass_count = sum(1 for mark in completed if mark.is_pass)
    fail_count = sum(1 for mark in completed if not mark.is_pass)
    average_final_marks = round(sum(mark.final_total for mark in completed) / len(completed), 2) if completed else 0
    average_internal_total = round(sum(mark.internal_total for mark in marks) / len(marks), 2) if marks else 0

    attendance_rows = db.execute(attendance_stmt.group_by(AttendanceSession.date).order_by(AttendanceSession.date)).all()
    average_attendance_percentage = round(sum(float(row[1]) for row in attendance_rows) / len(attendance_rows), 2) if attendance_rows else 0
    attendance_trend = [TrendPoint(label=row[0].isoformat(), value=round(float(row[1] or 0), 2)) for row in attendance_rows]

    subject_rows = db.execute(subject_average_stmt.group_by(Subject.name).order_by(Subject.name)).all()
    subject_average_marks = [TrendPoint(label=row[0], value=round(float(row[1] or 0), 2)) for row in subject_rows]

    return AnalyticsSummary(
        total_students=total_students,
        pass_count=pass_count,
        fail_count=fail_count,
        average_final_marks=average_final_marks,
        average_internal_total=average_internal_total,
        average_attendance_percentage=average_attendance_percentage,
        pass_fail_distribution=[TrendPoint(label="Pass", value=pass_count), TrendPoint(label="Fail", value=fail_count)],
        attendance_trend=attendance_trend,
        subject_average_marks=subject_average_marks,
    )
