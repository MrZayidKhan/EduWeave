from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Subject(Base):
    __tablename__ = "subjects"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    semester: Mapped[int] = mapped_column(nullable=False)
    credits: Mapped[int] = mapped_column(nullable=False, default=3)
    department_id: Mapped[int] = mapped_column(ForeignKey("departments.id"), nullable=False)

    department = relationship("Department", back_populates="subjects")
    assignments = relationship("FacultyAssignment", back_populates="subject")
    marks = relationship("InternalMark", back_populates="subject")
    attendance_sessions = relationship("AttendanceSession", back_populates="subject")
