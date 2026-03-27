from sqlalchemy import ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class FacultyAssignment(Base):
    __tablename__ = "faculty_assignments"
    __table_args__ = (
        UniqueConstraint("faculty_id", name="uq_faculty_single_assignment"),
        UniqueConstraint("subject_id", name="uq_subject_single_assignment"),
        UniqueConstraint("section_id", name="uq_section_single_assignment"),
        UniqueConstraint("faculty_id", "subject_id", "section_id", name="uq_faculty_subject_section"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    faculty_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.id"), nullable=False)
    section_id: Mapped[int] = mapped_column(ForeignKey("sections.id"), nullable=False)

    faculty = relationship("User", back_populates="faculty_assignments")
    subject = relationship("Subject", back_populates="assignments")
    section = relationship("Section", back_populates="assignments")
