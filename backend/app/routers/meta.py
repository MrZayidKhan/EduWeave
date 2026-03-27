from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import AttendanceSession, Department, FacultyAssignment, Section, Subject, User
from app.schemas.meta import AssignmentOption, AttendanceSessionOption, CatalogResponse, DepartmentOption, SectionOption, SubjectOption, UserOption


router = APIRouter(prefix="/meta", tags=["meta"])


@router.get("/catalog", response_model=CatalogResponse)
def get_catalog(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    departments = list(db.scalars(select(Department).order_by(Department.name)))
    sections_query = select(Section).options(joinedload(Section.department)).order_by(Section.department_id, Section.semester, Section.name)
    subjects_query = select(Subject).options(joinedload(Subject.department)).order_by(Subject.department_id, Subject.semester, Subject.code)
    faculty_query = select(User).options(joinedload(User.department)).where(User.role == "faculty").order_by(User.full_name)
    student_query = select(User).options(joinedload(User.department), joinedload(User.section)).where(User.role == "student").order_by(User.full_name)
    assignment_query = select(FacultyAssignment).options(joinedload(FacultyAssignment.faculty), joinedload(FacultyAssignment.subject), joinedload(FacultyAssignment.section)).order_by(FacultyAssignment.id)
    sessions_query = select(AttendanceSession).options(joinedload(AttendanceSession.subject), joinedload(AttendanceSession.section)).order_by(AttendanceSession.date.desc(), AttendanceSession.id.desc())

    if current_user.role == "hod" and current_user.department_id:
        sections_query = sections_query.where(Section.department_id == current_user.department_id)
        subjects_query = subjects_query.where(Subject.department_id == current_user.department_id)
        faculty_query = faculty_query.where(User.department_id == current_user.department_id)
        student_query = student_query.where(User.department_id == current_user.department_id)
        assignment_query = assignment_query.join(FacultyAssignment.subject).where(Subject.department_id == current_user.department_id)
        sessions_query = sessions_query.join(AttendanceSession.subject).where(Subject.department_id == current_user.department_id)
        departments = [department for department in departments if department.id == current_user.department_id]
    elif current_user.role == "faculty":
        assignments = list(db.scalars(assignment_query.where(FacultyAssignment.faculty_id == current_user.id)))
        subject_ids = {assignment.subject_id for assignment in assignments}
        section_ids = {assignment.section_id for assignment in assignments}
        sections_query = sections_query.where(Section.id.in_(section_ids)) if section_ids else sections_query.where(Section.id == -1)
        subjects_query = subjects_query.where(Subject.id.in_(subject_ids)) if subject_ids else subjects_query.where(Subject.id == -1)
        faculty_query = faculty_query.where(User.id == current_user.id)
        student_query = student_query.where(User.section_id.in_(section_ids)) if section_ids else student_query.where(User.id == -1)
        sessions_query = sessions_query.where(AttendanceSession.faculty_id == current_user.id)
        sections = list(db.scalars(sections_query))
        departments = [department for department in departments if department.id in {section.department_id for section in sections}]
        subjects = list(db.scalars(subjects_query))
        faculty_users = list(db.scalars(faculty_query))
        students = list(db.scalars(student_query))
        sessions = list(db.scalars(sessions_query))
        return CatalogResponse(
            departments=[DepartmentOption(id=d.id, name=d.name, code=d.code, branch=d.code) for d in departments],
            sections=[SectionOption(id=s.id, name=s.name, semester=s.semester, department_id=s.department_id, department_name=s.department.name, branch=s.department.code) for s in sections],
            subjects=[SubjectOption(id=s.id, name=s.name, code=s.code, semester=s.semester, credits=s.credits, department_id=s.department_id, department_name=s.department.name, branch=s.department.code) for s in subjects],
            faculty=[UserOption(id=u.id, full_name=u.full_name, email=u.email, role=u.role, department_id=u.department_id, department_name=u.department.name if u.department else None) for u in faculty_users],
            students=[UserOption(id=u.id, full_name=u.full_name, email=u.email, role=u.role, department_id=u.department_id, department_name=u.department.name if u.department else None, section_id=u.section_id, section_name=u.section.name if u.section else None, usn=u.usn, semester=u.semester) for u in students],
            assignments=[AssignmentOption(id=a.id, faculty_id=a.faculty_id, faculty_name=a.faculty.full_name, subject_id=a.subject_id, subject_name=a.subject.name, section_id=a.section_id, section_name=a.section.name) for a in assignments],
            attendance_sessions=[AttendanceSessionOption(id=s.id, date=s.date.isoformat(), subject_id=s.subject_id, subject_name=s.subject.name, section_id=s.section_id, section_name=s.section.name, is_finalized=s.is_finalized) for s in sessions],
        )

    sections = list(db.scalars(sections_query))
    subjects = list(db.scalars(subjects_query))
    faculty_users = list(db.scalars(faculty_query))
    students = list(db.scalars(student_query))
    assignments = list(db.scalars(assignment_query))
    sessions = list(db.scalars(sessions_query.limit(50)))
    return CatalogResponse(
        departments=[DepartmentOption(id=d.id, name=d.name, code=d.code, branch=d.code) for d in departments],
        sections=[SectionOption(id=s.id, name=s.name, semester=s.semester, department_id=s.department_id, department_name=s.department.name, branch=s.department.code) for s in sections],
        subjects=[SubjectOption(id=s.id, name=s.name, code=s.code, semester=s.semester, credits=s.credits, department_id=s.department_id, department_name=s.department.name, branch=s.department.code) for s in subjects],
        faculty=[UserOption(id=u.id, full_name=u.full_name, email=u.email, role=u.role, department_id=u.department_id, department_name=u.department.name if u.department else None) for u in faculty_users],
        students=[UserOption(id=u.id, full_name=u.full_name, email=u.email, role=u.role, department_id=u.department_id, department_name=u.department.name if u.department else None, section_id=u.section_id, section_name=u.section.name if u.section else None, usn=u.usn, semester=u.semester) for u in students],
        assignments=[AssignmentOption(id=a.id, faculty_id=a.faculty_id, faculty_name=a.faculty.full_name, subject_id=a.subject_id, subject_name=a.subject.name, section_id=a.section_id, section_name=a.section.name) for a in assignments],
        attendance_sessions=[AttendanceSessionOption(id=s.id, date=s.date.isoformat(), subject_id=s.subject_id, subject_name=s.subject.name, section_id=s.section_id, section_name=s.section.name, is_finalized=s.is_finalized) for s in sessions],
    )
