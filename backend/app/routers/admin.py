from io import BytesIO
from typing import Literal

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import Response
from openpyxl import load_workbook
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.core.security import hash_password
from app.models import AuditLog, Department, InternalMark, Section, Subject, User
from app.schemas.admin import AuditLogResponse, BulkUploadResponse, RoleBasedUserCreate, SeeMarksCreate, UploadFailure, UserCreate
from app.schemas.analytics import AnalyticsSummary
from app.schemas.auth import UserSummary
from app.services.analytics import build_analytics
from app.services.audit import log_audit
from app.services.marks import recompute_mark
from app.services.reports import build_admin_report_lines, build_filename, build_pdf_bytes


router = APIRouter(prefix="/admin", tags=["admin"])


def validate_user_payload(db: Session, payload: UserCreate) -> None:
    department = db.get(Department, payload.department_id) if payload.department_id else None
    section = db.get(Section, payload.section_id) if payload.section_id else None
    if payload.department_id and not department:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Department not found")
    if payload.section_id and not section:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Section not found")
    if section and payload.department_id and section.department_id != payload.department_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Section does not belong to the selected department")
    if payload.role == "student" and (not payload.department_id or not payload.section_id or not payload.semester):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Student must include department, section, and semester")
    if payload.role in {"hod", "faculty"} and not payload.department_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Faculty and HOD must include department")


def create_user_record(db: Session, payload: UserCreate, admin: User) -> User:
    if db.scalar(select(User).where(User.email == payload.email)):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already exists")
    if payload.usn and db.scalar(select(User).where(User.usn == payload.usn)):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="USN already exists")
    validate_user_payload(db, payload)
    user = User(
        full_name=payload.full_name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=payload.role,
        department_id=payload.department_id,
        section_id=payload.section_id,
        semester=payload.semester,
        usn=payload.usn,
    )
    db.add(user)
    db.flush()
    log_audit(db, user=admin, action="create", entity="user", new_value={"id": user.id, "email": payload.email, "role": payload.role})
    return user


def wrap_role_payload(role: str, payload: RoleBasedUserCreate) -> UserCreate:
    return UserCreate(full_name=payload.full_name, email=payload.email, password=payload.password, role=role, department_id=payload.department_id, section_id=payload.section_id, semester=payload.semester, usn=payload.usn)


def apply_see_mark(db: Session, payload: SeeMarksCreate, admin: User, *, department_id: int | None = None):
    mark = db.scalar(select(InternalMark).where(InternalMark.student_id == payload.student_id, InternalMark.subject_id == payload.subject_id))
    subject = db.get(Subject, payload.subject_id)
    student = db.get(User, payload.student_id)
    if not mark or not subject or not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student mark record not found")
    if department_id is not None and (student.department_id != department_id or subject.department_id != department_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Student or subject does not belong to the selected branch")
    if not mark.eligible_for_see:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Student is not eligible for SEE")
    old_value = {"see": mark.see, "see_scaled": mark.see_scaled, "final_total": mark.final_total, "is_pass": mark.is_pass}
    mark.see = payload.see
    recompute_mark(mark)
    log_audit(db, user=admin, action="update", entity=f"see_marks:{mark.id}", old_value=old_value, new_value={"see": mark.see, "see_scaled": mark.see_scaled, "final_total": mark.final_total, "is_pass": mark.is_pass})
    return mark


@router.post("/users/hod", response_model=UserSummary)
def create_hod_user(payload: RoleBasedUserCreate, db: Session = Depends(get_db), admin: User = Depends(require_role("admin"))):
    user = create_user_record(db, wrap_role_payload("hod", payload), admin)
    db.commit()
    db.refresh(user)
    return user


@router.post("/users/faculty", response_model=UserSummary)
def create_faculty_user(payload: RoleBasedUserCreate, db: Session = Depends(get_db), admin: User = Depends(require_role("admin"))):
    user = create_user_record(db, wrap_role_payload("faculty", payload), admin)
    db.commit()
    db.refresh(user)
    return user


@router.post("/users/student", response_model=UserSummary)
def create_student_user(payload: RoleBasedUserCreate, db: Session = Depends(get_db), admin: User = Depends(require_role("admin"))):
    user = create_user_record(db, wrap_role_payload("student", payload), admin)
    db.commit()
    db.refresh(user)
    return user


@router.post("/users/{role}/upload", response_model=BulkUploadResponse)
def bulk_upload_users(role: str, file: UploadFile = File(...), db: Session = Depends(get_db), admin: User = Depends(require_role("admin"))):
    if role not in {"hod", "faculty", "student"}:
        raise HTTPException(status_code=400, detail="Bulk upload is supported only for hod, faculty, and student")
    if not file.filename.lower().endswith(".xlsx"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only .xlsx files are supported")
    workbook = load_workbook(filename=BytesIO(file.file.read()), data_only=True)
    sheet = workbook.active
    headers = [cell.value for cell in next(sheet.iter_rows(min_row=1, max_row=1))]
    expected = ["full_name", "email", "password", "department_id"] if role in {"hod", "faculty"} else ["full_name", "email", "password", "department_id", "section_id", "semester", "usn"]
    if headers != expected:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Excel headers must be {expected}")
    success = 0
    failed: list[UploadFailure] = []
    for row_number, row in enumerate(sheet.iter_rows(min_row=2, values_only=True), start=2):
        if not any(row):
            continue
        try:
            payload = RoleBasedUserCreate(
                full_name=str(row[0]).strip(),
                email=str(row[1]).strip(),
                password=str(row[2]),
                department_id=int(row[3]) if row[3] is not None else None,
                section_id=int(row[4]) if role == "student" and row[4] is not None else None,
                semester=int(row[5]) if role == "student" and row[5] is not None else None,
                usn=str(row[6]).strip() if role == "student" and row[6] is not None else None,
            )
            create_user_record(db, wrap_role_payload(role, payload), admin)
            db.commit()
            success += 1
        except Exception as exc:
            db.rollback()
            failed.append(UploadFailure(row=row_number, error=str(getattr(exc, "detail", exc))))
    return BulkUploadResponse(success=success, failed=failed)


@router.post("/marks/see")
def enter_see_marks(payload: SeeMarksCreate, db: Session = Depends(get_db), admin: User = Depends(require_role("admin"))):
    mark = apply_see_mark(db, payload, admin)
    db.commit()
    return {"message": "SEE marks updated", "final_total": mark.final_total, "result": "PASS" if mark.is_pass else "FAIL"}


@router.post("/marks/see/upload", response_model=BulkUploadResponse)
def bulk_upload_see_marks(
    file: UploadFile = File(...),
    department_id: int | None = Form(None),
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    if department_id is not None and not db.get(Department, department_id):
        raise HTTPException(status_code=400, detail="Selected branch was not found")
    if not file.filename.lower().endswith(".xlsx"):
        raise HTTPException(status_code=400, detail="Only .xlsx files are supported")
    workbook = load_workbook(filename=BytesIO(file.file.read()), data_only=True)
    sheet = workbook.active
    headers = [cell.value for cell in next(sheet.iter_rows(min_row=1, max_row=1))]
    expected = ["student_id", "subject_id", "see_marks"]
    if headers != expected:
        raise HTTPException(status_code=400, detail=f"Excel headers must be {expected}")
    success = 0
    failed: list[UploadFailure] = []
    for row_number, row in enumerate(sheet.iter_rows(min_row=2, values_only=True), start=2):
        if not any(row):
            continue
        try:
            payload = SeeMarksCreate(student_id=int(row[0]), subject_id=int(row[1]), see=float(row[2]))
            apply_see_mark(db, payload, admin, department_id=department_id)
            db.commit()
            success += 1
        except Exception as exc:
            db.rollback()
            failed.append(UploadFailure(row=row_number, error=str(getattr(exc, "detail", exc))))
    return BulkUploadResponse(success=success, failed=failed)


@router.get("/analytics", response_model=AnalyticsSummary)
def admin_analytics(
    department_id: int | None = None,
    section_id: int | None = None,
    faculty_id: int | None = None,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    _ = admin
    return build_analytics(db, department_id=department_id, section_id=section_id, faculty_id=faculty_id)


@router.get("/report")
def admin_report(
    scope: Literal["department", "section", "faculty"] = "department",
    department_id: int | None = None,
    section_id: int | None = None,
    faculty_id: int | None = None,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    _ = admin
    if scope == "department" and not department_id:
        raise HTTPException(status_code=400, detail="Department report requires department_id")
    if scope == "section" and not section_id:
        raise HTTPException(status_code=400, detail="Section report requires section_id")
    if scope == "faculty" and not faculty_id:
        raise HTTPException(status_code=400, detail="Faculty report requires faculty_id")
    title, lines = build_admin_report_lines(db, scope=scope, department_id=department_id, section_id=section_id, faculty_id=faculty_id)
    pdf_bytes = build_pdf_bytes(title, lines)
    slug = f"{scope}-{department_id or section_id or faculty_id or 'all'}"
    filename = build_filename("admin-report", slug)
    headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
    return Response(content=pdf_bytes, media_type="application/pdf", headers=headers)


@router.get("/audit", response_model=list[AuditLogResponse])
def audit_logs(db: Session = Depends(get_db), admin: User = Depends(require_role("admin"))):
    _ = admin
    return list(db.scalars(select(AuditLog).order_by(AuditLog.timestamp.desc())))
