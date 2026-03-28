from sqlalchemy import Boolean, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(150), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    usn: Mapped[str | None] = mapped_column(String(50), unique=True, nullable=True)
    semester: Mapped[int | None] = mapped_column(nullable=True)
    department_id: Mapped[int | None] = mapped_column(ForeignKey("departments.id"), nullable=True)
    section_id: Mapped[int | None] = mapped_column(ForeignKey("sections.id"), nullable=True)

    department = relationship("Department", back_populates="users")
    section = relationship("Section", back_populates="students")
    faculty_assignments = relationship("FacultyAssignment", back_populates="faculty")
    audit_logs = relationship("AuditLog", back_populates="user")
    marks = relationship("InternalMark", foreign_keys="InternalMark.student_id", back_populates="student")
    faculty_marks = relationship("InternalMark", foreign_keys="InternalMark.faculty_id", back_populates="faculty")
