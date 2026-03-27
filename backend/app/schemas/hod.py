from pydantic import BaseModel


class FacultyAssignmentCreate(BaseModel):
    faculty_id: int
    subject_id: int
    section_id: int


class HODReportItem(BaseModel):
    subject_code: str
    subject_name: str
    section_name: str
    total_students: int
    eligible_students: int
    passed_students: int
    attendance_percentage_average: float
