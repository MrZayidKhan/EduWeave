from pydantic import BaseModel


class LowAttendanceItem(BaseModel):
    subject_code: str
    subject_name: str
    attendance_percentage: float


class StudentDashboardCard(BaseModel):
    attendance_percentage: float
    eligible_subjects: int
    total_subjects: int
    passed_subjects: int
    sgpa: float
    cgpa: float
    has_low_attendance: bool
    low_attendance_subjects: list[LowAttendanceItem]


class StudentMarkItem(BaseModel):
    subject_code: str
    subject_name: str
    credits: int
    internal1: float
    internal2: float
    internal3: float
    raw_internal: float
    scaled_internal: float
    aba: float
    internal_total: float
    eligible_for_see: bool
    see: float | None
    see_scaled: float
    final_total: float
    result: str


class StudentAttendanceItem(BaseModel):
    subject_code: str
    subject_name: str
    attended_sessions: int
    total_sessions: int
    attendance_percentage: float
