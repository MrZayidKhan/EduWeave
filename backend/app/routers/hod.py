from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import case, exists, func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.models import AttendanceRecord, AttendanceSession, FacultyAssignment, InternalMark, Section, Subject, User
from app.schemas.analytics import AnalyticsSummary
from app.schemas.hod import FacultyAssignmentCreate, HODReportItem
from app.services.analytics import build_analytics
from app.services.audit import log_audit
from app.services.policies import validate_subject_section


router = APIRouter(prefix="/hod", tags=["hod"])


@router.post("/assign")
def assign_faculty(payload: FacultyAssignmentCreate, db: Session = Depends(get_db), hod: User = Depends(require_role("hod"))):
    faculty = db.get(User, payload.faculty_id)
    subject = db.get(Subject, payload.subject_id)
    section = db.get(Section, payload.section_id)
    if not faculty or faculty.role != "faculty" or not subject or not section:
        raise HTTPException(status_code=400, detail="Invalid faculty, subject, or section")
    if hod.department_id and (subject.department_id != hod.department_id or section.department_id != hod.department_id or faculty.department_id != hod.department_id):
        raise HTTPException(status_code=403, detail="HOD can only assign within their own department")
    validate_subject_section(subject, section)
    if db.scalar(select(FacultyAssignment).where(FacultyAssignment.faculty_id == faculty.id)):
        raise HTTPException(status_code=400, detail="Selected faculty is already assigned")
    if db.scalar(select(FacultyAssignment).where(FacultyAssignment.subject_id == subject.id)):
        raise HTTPException(status_code=400, detail="Selected subject is already assigned")
    if db.scalar(select(FacultyAssignment).where(FacultyAssignment.section_id == section.id)):
        raise HTTPException(status_code=400, detail="Selected section is already assigned")
    assignment = FacultyAssignment(faculty_id=faculty.id, subject_id=subject.id, section_id=section.id)
    db.add(assignment)
    log_audit(db, user=hod, action="create", entity="faculty_assignment", new_value={"faculty_id": faculty.id, "subject_id": subject.id, "section_id": section.id})
    db.commit()
    db.refresh(assignment)
    return {"message": "Faculty assigned successfully", "assignment_id": assignment.id}


@router.get("/reports", response_model=list[HODReportItem])
def reports(db: Session = Depends(get_db), hod: User = Depends(require_role("hod"))):
    attendance_subquery = (
        select(
            AttendanceSession.subject_id.label("subject_id"),
            AttendanceSession.section_id.label("section_id"),
            func.avg(case((AttendanceRecord.status == "present", 100.0), else_=0.0)).label("attendance_average"),
        )
        .join(AttendanceRecord, AttendanceRecord.session_id == AttendanceSession.id)
        .group_by(AttendanceSession.subject_id, AttendanceSession.section_id)
        .subquery()
    )
    stmt = (
        select(
            Subject.code,
            Subject.name,
            Section.name,
            func.count(InternalMark.id),
            func.sum(case((InternalMark.eligible_for_see.is_(True), 1), else_=0)),
            func.sum(case((InternalMark.is_pass.is_(True), 1), else_=0)),
            func.coalesce(attendance_subquery.c.attendance_average, 0.0),
        )
        .join(InternalMark, InternalMark.subject_id == Subject.id)
        .join(Section, Section.id == InternalMark.section_id)
        .outerjoin(attendance_subquery, (attendance_subquery.c.subject_id == Subject.id) & (attendance_subquery.c.section_id == Section.id))
        .group_by(Subject.code, Subject.name, Section.name, attendance_subquery.c.attendance_average)
    )
    if hod.department_id:
        stmt = stmt.where(Subject.department_id == hod.department_id)
    rows = db.execute(stmt).all()
    return [HODReportItem(subject_code=row[0], subject_name=row[1], section_name=row[2], total_students=int(row[3] or 0), eligible_students=int(row[4] or 0), passed_students=int(row[5] or 0), attendance_percentage_average=round(float(row[6] or 0), 2)) for row in rows]


@router.get("/analytics", response_model=AnalyticsSummary)
def hod_analytics(section_id: int | None = None, db: Session = Depends(get_db), hod: User = Depends(require_role("hod"))):
    if section_id:
        section = db.get(Section, section_id)
        if not section or section.department_id != hod.department_id:
            raise HTTPException(status_code=404, detail="Section not found for this department")
    return build_analytics(db, department_id=hod.department_id, section_id=section_id)
