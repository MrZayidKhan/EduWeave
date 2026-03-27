from pydantic import BaseModel


class DepartmentOption(BaseModel):
    id: int
    name: str
    code: str
    branch: str


class SectionOption(BaseModel):
    id: int
    name: str
    semester: int
    department_id: int
    department_name: str
    branch: str


class SubjectOption(BaseModel):
    id: int
    name: str
    code: str
    semester: int
    credits: int
    department_id: int
    department_name: str
    branch: str


class UserOption(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    department_id: int | None = None
    department_name: str | None = None
    section_id: int | None = None
    section_name: str | None = None
    usn: str | None = None
    semester: int | None = None


class AssignmentOption(BaseModel):
    id: int
    faculty_id: int
    faculty_name: str
    subject_id: int
    subject_name: str
    section_id: int
    section_name: str


class AttendanceSessionOption(BaseModel):
    id: int
    date: str
    subject_id: int
    subject_name: str
    section_id: int
    section_name: str
    is_finalized: bool


class CatalogResponse(BaseModel):
    departments: list[DepartmentOption]
    sections: list[SectionOption]
    subjects: list[SubjectOption]
    faculty: list[UserOption]
    students: list[UserOption]
    assignments: list[AssignmentOption]
    attendance_sessions: list[AttendanceSessionOption]
