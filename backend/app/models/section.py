from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Section(Base):
    __tablename__ = "sections"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(50), nullable=False)
    semester: Mapped[int] = mapped_column(nullable=False)
    department_id: Mapped[int] = mapped_column(ForeignKey("departments.id"), nullable=False)

    department = relationship("Department", back_populates="sections")
    students = relationship("User", back_populates="section")
    assignments = relationship("FacultyAssignment", back_populates="section")
    attendance_sessions = relationship("AttendanceSession", back_populates="section")
