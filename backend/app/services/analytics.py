from collections import defaultdict

from sqlalchemy import case, func, select
from sqlalchemy.orm import Session, joinedload

from app.models import AttendanceRecord, AttendanceSession, Department, InternalMark, Subject, User
from app.schemas.analytics import AnalyticsSummary, LeaderboardEntry, TrendPoint


LOW_ATTENDANCE_THRESHOLD = 75


def _round(value: float | None) -> float:
    return round(float(value or 0), 2)


def build_analytics(
    db: Session,
    *,
    department_id: int | None = None,
    section_id: int | None = None,
    faculty_id: int | None = None,
) -> AnalyticsSummary:
    marks_stmt = (
        select(InternalMark)
        .options(joinedload(InternalMark.subject), joinedload(InternalMark.student), joinedload(InternalMark.faculty))
        .join(InternalMark.subject)
        .join(InternalMark.student)
    )
    attendance_stmt = (
        select(
            AttendanceSession.date,
            func.avg(case((AttendanceRecord.status == "present", 100.0), else_=0.0)).label("attendance_average"),
        )
        .join(AttendanceRecord, AttendanceRecord.session_id == AttendanceSession.id)
        .join(AttendanceSession.subject)
        .join(User, User.id == AttendanceRecord.student_id)
    )
    subject_average_stmt = select(Subject.name, func.avg(InternalMark.final_total)).join(InternalMark, InternalMark.subject_id == Subject.id)
    department_average_stmt = select(Department.code, func.avg(InternalMark.final_total)).join(Subject, Subject.department_id == Department.id).join(InternalMark, InternalMark.subject_id == Subject.id)
    faculty_average_stmt = select(User.full_name, func.avg(InternalMark.final_total)).join(InternalMark, InternalMark.faculty_id == User.id).where(User.role == "faculty")

    if department_id is not None:
        marks_stmt = marks_stmt.where(Subject.department_id == department_id)
        attendance_stmt = attendance_stmt.where(Subject.department_id == department_id)
        subject_average_stmt = subject_average_stmt.where(Subject.department_id == department_id)
        department_average_stmt = department_average_stmt.where(Subject.department_id == department_id)
        faculty_average_stmt = faculty_average_stmt.join(InternalMark.subject).where(Subject.department_id == department_id)
    if section_id is not None:
        marks_stmt = marks_stmt.where(InternalMark.section_id == section_id)
        attendance_stmt = attendance_stmt.where(AttendanceSession.section_id == section_id)
        subject_average_stmt = subject_average_stmt.where(InternalMark.section_id == section_id)
        department_average_stmt = department_average_stmt.where(InternalMark.section_id == section_id)
        faculty_average_stmt = faculty_average_stmt.where(InternalMark.section_id == section_id)
    if faculty_id is not None:
        marks_stmt = marks_stmt.where(InternalMark.faculty_id == faculty_id)
        attendance_stmt = attendance_stmt.where(AttendanceSession.faculty_id == faculty_id)
        subject_average_stmt = subject_average_stmt.where(InternalMark.faculty_id == faculty_id)
        department_average_stmt = department_average_stmt.where(InternalMark.faculty_id == faculty_id)
        faculty_average_stmt = faculty_average_stmt.where(User.id == faculty_id)

    marks = list(db.scalars(marks_stmt.order_by(InternalMark.student_id, InternalMark.subject_id)))
    student_ids = {mark.student_id for mark in marks}
    total_students = len(student_ids)
    completed = [mark for mark in marks if mark.see is not None]
    pass_count = sum(1 for mark in completed if mark.is_pass)
    fail_count = sum(1 for mark in completed if not mark.is_pass)
    average_final_marks = _round(sum(mark.final_total for mark in completed) / len(completed)) if completed else 0
    average_internal_total = _round(sum(mark.internal_total for mark in marks) / len(marks)) if marks else 0

    attendance_rows = db.execute(attendance_stmt.group_by(AttendanceSession.date).order_by(AttendanceSession.date)).all()
    attendance_trend = [TrendPoint(label=row[0].isoformat(), value=_round(row[1])) for row in attendance_rows]
    average_attendance_percentage = _round(sum(point.value for point in attendance_trend) / len(attendance_trend)) if attendance_trend else 0

    subject_rows = db.execute(subject_average_stmt.group_by(Subject.name).order_by(Subject.name)).all()
    subject_average_marks = [TrendPoint(label=row[0], value=_round(row[1])) for row in subject_rows]

    department_rows = db.execute(department_average_stmt.group_by(Department.code).order_by(Department.code)).all()
    department_average_marks = [TrendPoint(label=row[0], value=_round(row[1])) for row in department_rows]

    faculty_rows = db.execute(faculty_average_stmt.group_by(User.full_name).order_by(User.full_name)).all()
    faculty_average_marks = [TrendPoint(label=row[0], value=_round(row[1])) for row in faculty_rows]

    attendance_by_student: dict[int, list[float]] = defaultdict(list)
    if student_ids:
        student_attendance_rows = db.execute(
            select(
                AttendanceRecord.student_id,
                func.avg(case((AttendanceRecord.status == "present", 100.0), else_=0.0)).label("attendance_average"),
            )
            .join(AttendanceSession, AttendanceSession.id == AttendanceRecord.session_id)
            .join(AttendanceSession.subject)
            .where(AttendanceRecord.student_id.in_(student_ids))
            .group_by(AttendanceRecord.student_id)
        ).all()
        for row in student_attendance_rows:
            attendance_by_student[int(row[0])].append(_round(row[1]))

    below = 0
    medium = 0
    high = 0
    for student_id in student_ids:
        attendance_values = attendance_by_student.get(student_id, [0])
        attendance_value = _round(sum(attendance_values) / len(attendance_values)) if attendance_values else 0
        if attendance_value < LOW_ATTENDANCE_THRESHOLD:
            below += 1
        elif attendance_value < 90:
            medium += 1
        else:
            high += 1
    attendance_distribution = [
        TrendPoint(label="Below 75%", value=below),
        TrendPoint(label="75-89%", value=medium),
        TrendPoint(label="90%+", value=high),
    ]

    student_scores: dict[int, dict[str, float | str]] = {}
    for mark in completed:
        entry = student_scores.setdefault(
            mark.student_id,
            {"name": mark.student.full_name if mark.student else f"Student {mark.student_id}", "total": 0.0, "count": 0.0},
        )
        entry["total"] += mark.final_total
        entry["count"] += 1
    leaderboard: list[LeaderboardEntry] = []
    for student_id, entry in student_scores.items():
        attendance_values = attendance_by_student.get(student_id, [0])
        leaderboard.append(
            LeaderboardEntry(
                id=student_id,
                name=str(entry["name"]),
                primary_value=_round(float(entry["total"]) / float(entry["count"])),
                secondary_value=_round(sum(attendance_values) / len(attendance_values)) if attendance_values else 0,
                note="Avg final / attendance",
            )
        )
    leaderboard.sort(key=lambda item: item.primary_value, reverse=True)
    top_performers = leaderboard[:5]
    lowest_performers = sorted(leaderboard, key=lambda item: item.primary_value)[:5]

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
        attendance_distribution=attendance_distribution,
        department_average_marks=department_average_marks,
        faculty_average_marks=faculty_average_marks,
        top_performers=top_performers,
        lowest_performers=lowest_performers,
    )
