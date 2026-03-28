from pydantic import BaseModel


class AnalyticsFilter(BaseModel):
    department_id: int | None = None
    section_id: int | None = None
    faculty_id: int | None = None


class TrendPoint(BaseModel):
    label: str
    value: float


class LeaderboardEntry(BaseModel):
    id: int
    name: str
    primary_value: float
    secondary_value: float | None = None
    note: str | None = None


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
    attendance_distribution: list[TrendPoint]
    department_average_marks: list[TrendPoint]
    faculty_average_marks: list[TrendPoint]
    top_performers: list[LeaderboardEntry]
    lowest_performers: list[LeaderboardEntry]
