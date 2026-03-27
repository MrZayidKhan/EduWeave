from app.models.audit_log import AuditLog
from app.models.attendance import AttendanceRecord, AttendanceSession
from app.models.assignment import FacultyAssignment
from app.models.department import Department
from app.models.deadline import Deadline
from app.models.marks import InternalMark
from app.models.section import Section
from app.models.subject import Subject
from app.models.user import User

__all__ = [
    "AuditLog",
    "AttendanceRecord",
    "AttendanceSession",
    "Department",
    "Deadline",
    "FacultyAssignment",
    "InternalMark",
    "Section",
    "Subject",
    "User",
]
