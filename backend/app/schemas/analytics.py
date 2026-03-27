from pydantic import BaseModel


class AnalyticsFilter(BaseModel):
    department_id: int | None = None
    section_id: int | None = None


class TrendPoint(BaseModel):
    label: str
    value: float


class AnalyticsSummary(BaseModel):
    total_students: int
    pass_count: int
    fail_count: int
    average_final_marks: float
    average_internal_total: float
    average_attendance_percentage: float
    pass_fail_distribution: list[TrendPoint]
    attendance_trend: list[TrendPoint]
    subject_average_marks: list[TrendPoint]
