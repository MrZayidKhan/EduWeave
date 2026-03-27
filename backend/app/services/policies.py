from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import FacultyAssignment, Section, Subject, User


def ensure_faculty_assignment(
    db: Session,
    *,
    faculty: User,
    subject_id: int,
    section_id: int,
) -> FacultyAssignment:
    assignment = db.scalar(
        select(FacultyAssignment).where(
            FacultyAssignment.faculty_id == faculty.id,
            FacultyAssignment.subject_id == subject_id,
            FacultyAssignment.section_id == section_id,
        )
    )
    if not assignment:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Faculty is not assigned to this subject-section")
    return assignment


def ensure_student_in_section(student: User | None, section_id: int) -> None:
    if not student or student.role != "student" or student.section_id != section_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Student does not belong to this section")


def validate_subject_section(subject: Subject, section: Section) -> None:
    if subject.department_id != section.department_id or subject.semester != section.semester:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Subject and section must belong to the same department and semester")
