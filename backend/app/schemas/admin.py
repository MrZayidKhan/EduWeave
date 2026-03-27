from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


AllowedRole = Literal["admin", "hod", "faculty", "student"]
CreateableRole = Literal["hod", "faculty", "student"]


class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str = Field(min_length=6)
    role: AllowedRole
    department_id: int | None = None
    section_id: int | None = None
    semester: int | None = None
    usn: str | None = None


class RoleBasedUserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str = Field(min_length=6)
    department_id: int | None = None
    section_id: int | None = None
    semester: int | None = None
    usn: str | None = None


class SeeMarksCreate(BaseModel):
    student_id: int
    subject_id: int
    see: float = Field(ge=0, le=100)


class UploadFailure(BaseModel):
    row: int
    error: str


class BulkUploadResponse(BaseModel):
    success: int
    failed: list[UploadFailure]


class AuditLogResponse(BaseModel):
    id: int
    user_id: int
    action: str
    entity: str
    old_value: str | None
    new_value: str | None
    timestamp: datetime

    model_config = {"from_attributes": True}
