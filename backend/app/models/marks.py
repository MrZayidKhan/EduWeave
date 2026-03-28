from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class InternalMark(Base):
    __tablename__ = "internal_marks"
    __table_args__ = (
        UniqueConstraint("student_id", "subject_id", name="uq_student_subject_mark"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.id"), nullable=False)
    section_id: Mapped[int] = mapped_column(ForeignKey("sections.id"), nullable=False)
    faculty_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    internal1: Mapped[float] = mapped_column(Float, default=0)
    internal2: Mapped[float] = mapped_column(Float, default=0)
    internal3: Mapped[float] = mapped_column(Float, default=0)
    aba: Mapped[float] = mapped_column(Float, default=0)
    see: Mapped[float | None] = mapped_column(Float, nullable=True)
    raw_internal: Mapped[float] = mapped_column(Float, default=0)
    scaled_internal: Mapped[float] = mapped_column(Float, default=0)
    internal_total: Mapped[float] = mapped_column(Float, default=0)
    eligible_for_see: Mapped[bool] = mapped_column(Boolean, default=False)
    see_scaled: Mapped[float] = mapped_column(Float, default=0)
    final_total: Mapped[float] = mapped_column(Float, default=0)
    is_pass: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    student = relationship("User", foreign_keys=[student_id], back_populates="marks")
    faculty = relationship("User", foreign_keys=[faculty_id], back_populates="faculty_marks")
    subject = relationship("Subject", back_populates="marks")
