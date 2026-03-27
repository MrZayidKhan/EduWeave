from datetime import date

from pydantic import BaseModel, Field


class AttendanceSessionCreate(BaseModel):
    subject_id: int
    section_id: int
    date: date


class AttendanceSessionFinalize(BaseModel):
    session_id: int


class AttendanceItem(BaseModel):
    student_id: int
    status: str


class AttendanceMarkRequest(BaseModel):
    session_id: int
    items: list[AttendanceItem]


class InternalMarksCreate(BaseModel):
    student_id: int
    subject_id: int
    section_id: int
    internal1: float = Field(ge=0, le=15)
    internal2: float = Field(ge=0, le=30)
    internal3: float = Field(ge=0, le=30)
    aba: float = Field(ge=0, le=10)


class InternalMarksUpdate(BaseModel):
    internal1: float = Field(ge=0, le=15)
    internal2: float = Field(ge=0, le=30)
    internal3: float = Field(ge=0, le=30)
    aba: float = Field(ge=0, le=10)


class UploadFailure(BaseModel):
    row: int
    error: str


class BulkUploadResponse(BaseModel):
    success: int
    failed: list[UploadFailure]
