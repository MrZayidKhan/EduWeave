from datetime import datetime, timedelta

from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password
from app.models import AttendanceRecord, AttendanceSession, Department, Deadline, FacultyAssignment, InternalMark, Section, Subject, User
from app.services.marks import recompute_mark


DEPARTMENTS = [
    {
        "name": "Computer Science and Engineering",
        "code": "CSE",
        "hod": "Dr. Meera Srinivasan",
        "faculty": ["Arjun Menon", "Kavya Rao", "Nikhil Bhat", "Sneha Iyer", "Rohit Kulkarni", "Ishita Paul"],
        "students_a": ["Aarav Sharma", "Diya Nair", "Vihaan Patel", "Ananya Reddy", "Rishi Varma", "Maya Sen"],
        "students_b": ["Kiran Das", "Saanvi Joshi", "Aditya Rao", "Ira Kapoor", "Harsh Mehta", "Neha Pillai"],
        "subjects": [("Database Management Systems", "CSE501", 4), ("Operating Systems", "CSE502", 4), ("Computer Networks", "CSE503", 3)],
    },
    {
        "name": "Electronics and Communication Engineering",
        "code": "ECE",
        "hod": "Dr. Radhika Sen",
        "faculty": ["Pranav Shetty", "Aditi Verma", "Soham Dutta", "Naina Kapoor", "Rahul Nambiar", "Tanvi Joshi"],
        "students_a": ["Om Prakash", "Riya Shah", "Dev Mehra", "Aisha Khan", "Varun Iyer", "Pooja Menon"],
        "students_b": ["Yash Jain", "Tara Bedi", "Gautam Rao", "Mihika Das", "Rohan Kapoor", "Simran Ali"],
        "subjects": [("Digital Signal Processing", "ECE501", 4), ("Microcontrollers", "ECE502", 4), ("VLSI Design", "ECE503", 3)],
    },
    {
        "name": "Mechanical Engineering",
        "code": "ME",
        "hod": "Dr. Harish Narayan",
        "faculty": ["Vikram Sethi", "Pallavi Rao", "Karthik Anand", "Sonia Bansal", "Aman Gupta", "Leena Thomas"],
        "students_a": ["Nirav Shah", "Tanya Thomas", "Abhay Mishra", "Ritu Sharma", "Kunal Joshi", "Esha Bose"],
        "students_b": ["Deep Patel", "Aarohi Jain", "Manav Suri", "Isha Verghese", "Siddharth Roy", "Charu Nair"],
        "subjects": [("Thermodynamics II", "ME501", 4), ("Manufacturing Systems", "ME502", 4), ("Fluid Machinery", "ME503", 3)],
    },
]


def make_hod_email(code: str) -> str:
    return f"{code.lower()}hod@example.com"


def make_faculty_email(code: str, full_name: str) -> str:
    first_name = full_name.split()[0].lower().replace("'", "")
    return f"{first_name}{code.lower()}@example.com"


def make_student_email(full_name: str) -> str:
    first_name = full_name.split()[0].lower().replace("'", "")
    return f"student{first_name}@example.com"


def seed():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin = User(full_name="Platform Administrator", email="admin@eduweave.com", password_hash=hash_password("Admin@123"), role="admin")
        db.add(admin)
        db.flush()

        section_students: dict[int, list[User]] = {}
        department_subjects: dict[int, list[Subject]] = {}
        assignments: list[FacultyAssignment] = []

        for spec in DEPARTMENTS:
            department = Department(name=spec["name"], code=spec["code"])
            db.add(department)
            db.flush()

            hod = User(full_name=spec["hod"], email=make_hod_email(spec["code"]), password_hash=hash_password("hod@123"), role="hod", department_id=department.id)
            db.add(hod)
            db.flush()

            section_a = Section(name="A", semester=5, department_id=department.id)
            section_b = Section(name="B", semester=5, department_id=department.id)
            db.add_all([section_a, section_b])
            db.flush()

            subjects = []
            for subject_name, code, credits in spec["subjects"]:
                subject = Subject(name=subject_name, code=code, semester=5, credits=credits, department_id=department.id)
                db.add(subject)
                db.flush()
                subjects.append(subject)
            department_subjects[department.id] = subjects

            faculty_users = []
            for name in spec["faculty"]:
                faculty = User(full_name=f"Prof. {name}", email=make_faculty_email(spec["code"], name), password_hash=hash_password("Faculty@123"), role="faculty", department_id=department.id)
                db.add(faculty)
                db.flush()
                faculty_users.append(faculty)

            students_a = []
            for index, name in enumerate(spec["students_a"], start=1):
                student = User(full_name=name, email=make_student_email(name), password_hash=hash_password("Student@123"), role="student", department_id=department.id, section_id=section_a.id, semester=5, usn=f"EW25{spec['code']}A{index:02d}")
                db.add(student)
                db.flush()
                students_a.append(student)
            students_b = []
            for index, name in enumerate(spec["students_b"], start=1):
                student = User(full_name=name, email=make_student_email(name), password_hash=hash_password("Student@123"), role="student", department_id=department.id, section_id=section_b.id, semester=5, usn=f"EW25{spec['code']}B{index:02d}")
                db.add(student)
                db.flush()
                students_b.append(student)
            section_students[section_a.id] = students_a
            section_students[section_b.id] = students_b

            assignment_specs = [(faculty_users[0], subjects[0], section_a), (faculty_users[1], subjects[1], section_b)]
            for faculty, subject, section in assignment_specs:
                assignment = FacultyAssignment(faculty_id=faculty.id, subject_id=subject.id, section_id=section.id)
                db.add(assignment)
                db.flush()
                assignments.append(assignment)

            db.add_all([
                Deadline(department_id=department.id, semester=5, deadline_type="attendance", due_at=datetime.utcnow() + timedelta(days=30)),
                Deadline(department_id=department.id, semester=5, deadline_type="internal_marks", due_at=datetime.utcnow() + timedelta(days=30)),
            ])

        db.flush()
        assignment_map = {(assignment.subject_id, assignment.section_id): assignment for assignment in assignments}
        today = datetime.utcnow().date()

        for department_id, subjects in department_subjects.items():
            dept_sections = [section_id for section_id, students in section_students.items() if students and students[0].department_id == department_id]
            for section_id in dept_sections:
                students = section_students[section_id]
                for subject_index, subject in enumerate(subjects):
                    assignment = assignment_map.get((subject.id, section_id))
                    if assignment:
                        for offset in [1, 0]:
                            session = AttendanceSession(date=today - timedelta(days=offset), subject_id=subject.id, section_id=section_id, faculty_id=assignment.faculty_id, is_finalized=True)
                            db.add(session)
                            db.flush()
                            for student_index, student in enumerate(students):
                                status = "present" if (student_index + subject_index + offset) % 4 != 0 else "absent"
                                db.add(AttendanceRecord(session_id=session.id, student_id=student.id, status=status))
                    for student_index, student in enumerate(students):
                        internal1 = min(15, 8 + ((student_index + subject_index) % 7))
                        internal2 = min(30, 14 + ((student_index * 3 + subject_index) % 12))
                        internal3 = min(30, 15 + ((student_index * 2 + subject_index) % 12))
                        aba = min(10, 5 + ((student_index + subject_index) % 5))
                        if student_index == 0 and subject_index == 0:
                            internal1, internal2, internal3, aba = 4, 8, 9, 2
                        faculty_id = assignment.faculty_id if assignment else assignments[0].faculty_id
                        mark = InternalMark(student_id=student.id, subject_id=subject.id, section_id=section_id, faculty_id=faculty_id, internal1=internal1, internal2=internal2, internal3=internal3, aba=aba)
                        recompute_mark(mark)
                        if mark.eligible_for_see:
                            mark.see = min(100, 55 + ((student_index * 7 + subject_index * 4) % 38))
                            recompute_mark(mark)
                        db.add(mark)

        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
