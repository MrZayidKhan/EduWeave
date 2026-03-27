from datetime import datetime
from io import BytesIO

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from openpyxl import load_workbook
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.models import AttendanceRecord, AttendanceSession, FacultyAssignment, InternalMark, Section, Subject, User
from app.schemas.analytics import AnalyticsSummary
from app.schemas.faculty import AttendanceMarkRequest, AttendanceSessionCreate, AttendanceSessionFinalize, BulkUploadResponse, InternalMarksCreate, InternalMarksUpdate, UploadFailure
from app.services.analytics import build_analytics
from app.services.audit import log_audit
from app.services.marks import recompute_mark
from app.services.policies import ensure_faculty_assignment, ensure_student_in_section, validate_subject_section


router = APIRouter(prefix="/faculty", tags=["faculty"])


def upsert_internal_mark(db: Session, faculty: User, payload: InternalMarksCreate):
    ensure_faculty_assignment(db, faculty=faculty, subject_id=payload.subject_id, section_id=payload.section_id)
    student = db.get(User, payload.student_id)
    section = db.get(Section, payload.section_id)
    subject = db.get(Subject, payload.subject_id)
    if not student or not section or not subject:
        raise HTTPException(status_code=404, detail="Student, subject, or section not found")
    validate_subject_section(subject, section)
    ensure_student_in_section(student, payload.section_id)
    mark = db.scalar(select(InternalMark).where(InternalMark.student_id == payload.student_id, InternalMark.subject_id == payload.subject_id))
    action = "create"
    old_value = None
    if not mark:
        mark = InternalMark(student_id=payload.student_id, subject_id=payload.subject_id, section_id=payload.section_id, faculty_id=faculty.id)
        db.add(mark)
    else:
        action = "update"
        old_value = {"internal1": mark.internal1, "internal2": mark.internal2, "internal3": mark.internal3, "aba": mark.aba, "internal_total": mark.internal_total}
    mark.internal1 = payload.internal1
    mark.internal2 = payload.internal2
    mark.internal3 = payload.internal3
    mark.aba = payload.aba
    recompute_mark(mark)
    if not mark.eligible_for_see:
        mark.see = None
        mark.see_scaled = 0
        mark.final_total = mark.internal_total
        mark.is_pass = False
    log_audit(db, user=faculty, action=action, entity=f"internal_mark:{payload.student_id}:{payload.subject_id}", old_value=old_value, new_value={"student_id": payload.student_id, "subject_id": payload.subject_id, "internal_total": mark.internal_total, "eligible_for_see": mark.eligible_for_see})
    db.flush()
    return mark


def get_or_create_session(db: Session, *, faculty: User, subject_id: int, section_id: int, date_value):
    ensure_faculty_assignment(db, faculty=faculty, subject_id=subject_id, section_id=section_id)
    section = db.get(Section, section_id)
    subject = db.get(Subject, subject_id)
    if not section or not subject:
        raise HTTPException(status_code=404, detail="Subject or section not found")
    validate_subject_section(subject, section)
    session = db.scalar(select(AttendanceSession).where(AttendanceSession.subject_id == subject_id, AttendanceSession.section_id == section_id, AttendanceSession.date == date_value, AttendanceSession.faculty_id == faculty.id))
    if not session:
        session = AttendanceSession(date=date_value, subject_id=subject_id, section_id=section_id, faculty_id=faculty.id, is_finalized=False)
        db.add(session)
        db.flush()
        log_audit(db, user=faculty, action="create", entity="attendance_session", new_value={"date": str(date_value), "subject_id": subject_id, "section_id": section_id})
    return session


def ensure_session_editable(session: AttendanceSession):
    if session.is_finalized:
        raise HTTPException(status_code=400, detail="Attendance session has already been finalized")


@router.post("/attendance/session")
def create_attendance_session(payload: AttendanceSessionCreate, db: Session = Depends(get_db), faculty: User = Depends(require_role("faculty"))):
    session = get_or_create_session(db, faculty=faculty, subject_id=payload.subject_id, section_id=payload.section_id, date_value=payload.date)
    db.commit()
    return {"message": "Attendance session ready", "session_id": session.id, "is_finalized": session.is_finalized}


@router.post("/attendance/mark")
def mark_attendance(payload: AttendanceMarkRequest, db: Session = Depends(get_db), faculty: User = Depends(require_role("faculty"))):
    session = db.get(AttendanceSession, payload.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Attendance session not found")
    ensure_faculty_assignment(db, faculty=faculty, subject_id=session.subject_id, section_id=session.section_id)
    ensure_session_editable(session)
    for item in payload.items:
        if item.status not in {"present", "absent"}:
            raise HTTPException(status_code=400, detail="Status must be present or absent")
        student = db.get(User, item.student_id)
        ensure_student_in_section(student, session.section_id)
        existing = db.scalar(select(AttendanceRecord).where(AttendanceRecord.session_id == session.id, AttendanceRecord.student_id == item.student_id))
        old_value = {"status": existing.status} if existing else None
        if existing:
            existing.status = item.status
            entity = f"attendance_record:{existing.id}"
        else:
            existing = AttendanceRecord(session_id=session.id, student_id=item.student_id, status=item.status)
            db.add(existing)
            entity = "attendance_record"
        log_audit(db, user=faculty, action="upsert", entity=entity, old_value=old_value, new_value={"session_id": session.id, "student_id": item.student_id, "status": item.status})
    db.commit()
    return {"message": "Attendance updated successfully"}


@router.post("/attendance/finalize")
def finalize_attendance_session(payload: AttendanceSessionFinalize, db: Session = Depends(get_db), faculty: User = Depends(require_role("faculty"))):
    session = db.get(AttendanceSession, payload.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Attendance session not found")
    ensure_faculty_assignment(db, faculty=faculty, subject_id=session.subject_id, section_id=session.section_id)
    ensure_session_editable(session)
    session.is_finalized = True
    log_audit(db, user=faculty, action="finalize", entity=f"attendance_session:{session.id}", new_value={"session_id": session.id, "is_finalized": True})
    db.commit()
    return {"message": "Attendance session finalized"}


@router.post("/attendance/upload", response_model=BulkUploadResponse)
def bulk_upload_attendance(file: UploadFile = File(...), db: Session = Depends(get_db), faculty: User = Depends(require_role("faculty"))):
    if not file.filename.lower().endswith(".xlsx"):
        raise HTTPException(status_code=400, detail="Only .xlsx files are supported")
    workbook = load_workbook(filename=BytesIO(file.file.read()), data_only=True)
    sheet = workbook.active
    headers = [cell.value for cell in next(sheet.iter_rows(min_row=1, max_row=1))]
    expected = ["student_id", "subject_id", "date", "status"]
    if headers != expected:
        raise HTTPException(status_code=400, detail=f"Excel headers must be {expected}")
    success = 0
    failed: list[UploadFailure] = []
    for row_number, row in enumerate(sheet.iter_rows(min_row=2, values_only=True), start=2):
        if not any(row):
            continue
        try:
            student_id = int(row[0])
            subject_id = int(row[1])
            student = db.get(User, student_id)
            if not student or student.role != "student" or not student.section_id:
                raise HTTPException(status_code=400, detail="Invalid student_id")
            status_value = str(row[3]).strip().lower()
            if status_value not in {"present", "absent"}:
                raise HTTPException(status_code=400, detail="Status must be present or absent")
            date_value = row[2]
            if isinstance(date_value, datetime):
                date_value = date_value.date()
            if not hasattr(date_value, "isoformat"):
                raise HTTPException(status_code=400, detail="Invalid date format")
            session = get_or_create_session(db, faculty=faculty, subject_id=subject_id, section_id=student.section_id, date_value=date_value)
            ensure_session_editable(session)
            existing = db.scalar(select(AttendanceRecord).where(AttendanceRecord.session_id == session.id, AttendanceRecord.student_id == student_id))
            if existing:
                existing.status = status_value
            else:
                db.add(AttendanceRecord(session_id=session.id, student_id=student_id, status=status_value))
            db.commit()
            success += 1
        except Exception as exc:
            db.rollback()
            failed.append(UploadFailure(row=row_number, error=str(getattr(exc, "detail", exc))))
    return BulkUploadResponse(success=success, failed=failed)


@router.post("/marks/internal")
def create_internal_marks(payload: InternalMarksCreate, db: Session = Depends(get_db), faculty: User = Depends(require_role("faculty"))):
    mark = upsert_internal_mark(db, faculty, payload)
    db.commit()
    db.refresh(mark)
    return {"message": "Internal marks saved", "id": mark.id, "internal_total": mark.internal_total, "eligible_for_see": mark.eligible_for_see}


@router.post("/marks/internal/upload", response_model=BulkUploadResponse)
def bulk_upload_internal_marks(file: UploadFile = File(...), db: Session = Depends(get_db), faculty: User = Depends(require_role("faculty"))):
    if not file.filename.lower().endswith(".xlsx"):
        raise HTTPException(status_code=400, detail="Only .xlsx files are supported")
    workbook = load_workbook(filename=BytesIO(file.file.read()), data_only=True)
    sheet = workbook.active
    headers = [cell.value for cell in next(sheet.iter_rows(min_row=1, max_row=1))]
    expected = ["student_id", "subject_id", "internal1", "internal2", "internal3", "aba"]
    if headers != expected:
        raise HTTPException(status_code=400, detail=f"Excel headers must be {expected}")
    success = 0
    failed: list[UploadFailure] = []
    for row_number, row in enumerate(sheet.iter_rows(min_row=2, values_only=True), start=2):
        if not any(row):
            continue
        try:
            student_id = int(row[0])
            subject_id = int(row[1])
            student = db.get(User, student_id)
            if not student or student.role != "student" or not student.section_id:
                raise HTTPException(status_code=400, detail="Invalid student_id")
            payload = InternalMarksCreate(student_id=student_id, subject_id=subject_id, section_id=student.section_id, internal1=float(row[2]), internal2=float(row[3]), internal3=float(row[4]), aba=float(row[5]))
            upsert_internal_mark(db, faculty, payload)
            db.commit()
            success += 1
        except Exception as exc:
            db.rollback()
            failed.append(UploadFailure(row=row_number, error=str(getattr(exc, "detail", exc))))
    return BulkUploadResponse(success=success, failed=failed)


@router.put("/marks/internal/{mark_id}")
def update_internal_marks(mark_id: int, payload: InternalMarksUpdate, db: Session = Depends(get_db), faculty: User = Depends(require_role("faculty"))):
    mark = db.get(InternalMark, mark_id)
    if not mark:
        raise HTTPException(status_code=404, detail="Mark record not found")
    full_payload = InternalMarksCreate(student_id=mark.student_id, subject_id=mark.subject_id, section_id=mark.section_id, internal1=payload.internal1, internal2=payload.internal2, internal3=payload.internal3, aba=payload.aba)
    mark = upsert_internal_mark(db, faculty, full_payload)
    db.commit()
    return {"message": "Internal marks updated", "internal_total": mark.internal_total, "eligible_for_see": mark.eligible_for_see}


@router.get("/analytics", response_model=AnalyticsSummary)
def faculty_analytics(db: Session = Depends(get_db), faculty: User = Depends(require_role("faculty"))):
    assignment = db.scalar(select(FacultyAssignment).where(FacultyAssignment.faculty_id == faculty.id))
    if not assignment:
        return build_analytics(db, section_id=-1)
    subject = db.get(Subject, assignment.subject_id)
    return build_analytics(db, department_id=subject.department_id if subject else None, section_id=assignment.section_id)
