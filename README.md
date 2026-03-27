# EduWeave

EduWeave is a full-stack academic management system for attendance, internal assessments, ABA, SEE marks, eligibility control, pass/fail computation, SGPA/CGPA visibility, analytics, audit logging, and role-based workflows.

## Current System Scope

EduWeave currently supports:

- JWT login and protected routes
- Admin user management with role-first creation flow
- Role-specific bulk uploads for HOD, Faculty, and Student creation
- Admin manual SEE entry and SEE bulk upload
- Admin analytics by department and section
- HOD faculty assignment with unassigned faculty, subject, and section only
- HOD section analytics
- Faculty split pages for attendance, marks, and analytics
- Faculty attendance sessions with finalization lock
- Faculty internal marks entry and bulk upload
- Faculty attendance bulk upload
- Student dashboard with live attendance, marks, eligibility, final result, SGPA, and CGPA
- Audit logging for important writes

## Tech Stack

### Backend

- FastAPI
- PostgreSQL
- SQLAlchemy ORM
- Pydantic
- JWT authentication
- openpyxl for Excel uploads

### Frontend

- React with Vite
- Tailwind CSS
- Framer Motion
- Axios

## Academic Rules Implemented

### Internal marks

- Internal 1: 15
- Internal 2: 30
- Internal 3: 30
- Raw internal total: 75

### ABA

- max 10

### SEE

- max 100
- entered only by Admin

### Scaling and result logic

1. `raw_internal = internal1 + internal2 + internal3`
2. `scaled_internal = (raw_internal / 75) * 40`
3. `internal_total = scaled_internal + aba`
4. if `internal_total < 20`, SEE is blocked
5. `see_scaled = (SEE / 100) * 50`
6. `final_total = internal_total + see_scaled`
7. if `final_total < 40` -> `FAIL`, else `PASS`

## Current Role Flows

### Admin

Admin can:

- create HOD users
- create Faculty users
- create Student users
- bulk upload users by role
- enter SEE marks manually
- bulk upload SEE marks
- view audit logs
- view analytics by department and section

Admin does not assign faculty to subject or section.

### HOD

HOD can:

- assign one faculty to one subject and one section
- choose only unassigned faculty, subjects, and sections
- view analytics section-wise

HOD deadline configuration has been removed from the active UI flow.

### Faculty

Faculty can:

- create attendance sessions
- load students in the assigned class
- mark attendance
- finalize attendance sessions
- enter internal marks manually
- bulk upload internal marks
- bulk upload attendance
- view analytics for the assigned academic scope

Faculty is no longer blocked by deadline checks in the active workflow.

### Student

Student can view:

- attendance
- marks
- eligibility
- final result
- SGPA
- CGPA

## Frontend Pages

### Admin

- `/admin` -> user management, role-first creation, role-specific uploads, SEE entry, SEE bulk upload
- `/admin/analytics` -> department and section analytics

### HOD

- `/hod` -> simplified assignment workflow
- `/hod/analytics` -> section analytics

### Faculty

- `/faculty/attendance` -> create session, mark attendance, finalize session
- `/faculty/marks` -> manual marks and bulk marks upload
- `/faculty/analytics` -> analytics view

### Student

- `/student` -> dashboard

## Important API Endpoints

### Auth

- `POST /auth/login`
- `GET /auth/me`
- `GET /meta/catalog`

### Admin

- `POST /admin/users/hod`
- `POST /admin/users/faculty`
- `POST /admin/users/student`
- `POST /admin/users/hod/upload`
- `POST /admin/users/faculty/upload`
- `POST /admin/users/student/upload`
- `POST /admin/marks/see`
- `POST /admin/marks/see/upload`
- `GET /admin/analytics`
- `GET /admin/audit`

### HOD

- `POST /hod/assign`
- `GET /hod/reports`
- `GET /hod/analytics`

### Faculty

- `POST /faculty/attendance/session`
- `POST /faculty/attendance/mark`
- `POST /faculty/attendance/finalize`
- `POST /faculty/attendance/upload`
- `POST /faculty/marks/internal`
- `POST /faculty/marks/internal/upload`
- `PUT /faculty/marks/internal/{id}`
- `GET /faculty/analytics`

### Student

- `GET /student/dashboard`
- `GET /student/marks`
- `GET /student/attendance`

## Bulk Upload Formats

### HOD bulk upload

Headers:

- `full_name`
- `email`
- `password`
- `department_id`

Endpoint:

- `POST /admin/users/hod/upload`

### Faculty bulk upload

Headers:

- `full_name`
- `email`
- `password`
- `department_id`

Endpoint:

- `POST /admin/users/faculty/upload`

### Student bulk upload

Headers:

- `full_name`
- `email`
- `password`
- `department_id`
- `section_id`
- `semester`
- `usn`

Endpoint:

- `POST /admin/users/student/upload`

### SEE bulk upload

Headers:

- `student_id`
- `subject_id`
- `see_marks`

Endpoint:

- `POST /admin/marks/see/upload`

### Faculty internal marks bulk upload

Headers:

- `student_id`
- `subject_id`
- `internal1`
- `internal2`
- `internal3`
- `aba`

Endpoint:

- `POST /faculty/marks/internal/upload`

### Faculty attendance bulk upload

Headers:

- `student_id`
- `subject_id`
- `date`
- `status`

Endpoint:

- `POST /faculty/attendance/upload`

## Seed Data

Current seed data includes:

- 3 branches / departments
- 3 HODs
- realistic faculty names
- realistic student names
- 2 sections per department
- 3 subjects per department
- seeded attendance
- seeded internal marks
- seeded SEE marks for eligible records
- a limited set of active assignments so HOD can still test unassigned options

See [SEEDED_DATA.md](./SEEDED_DATA.md) for current seeded logins and naming patterns.

## Setup and Run

The full detailed environment setup is now documented separately in [LOCAL_SETUP_GUIDE.md](./LOCAL_SETUP_GUIDE.md).

### Quick start summary

1. Set up Python 3.10 virtual environment in `backend`
2. Install backend dependencies
3. Configure PostgreSQL and create database `eduweave`
4. Copy `backend/.env.example` to `backend/.env`
5. Run `python seed.py`
6. Start backend with `uvicorn app.main:app --reload`
7. Install frontend dependencies in `frontend`
8. Copy `frontend/.env.example` to `frontend/.env`
9. Run `npm run dev`
10. Open `http://127.0.0.1:5173`

## Important Files

- Backend entry: `backend/app/main.py`
- Admin router: `backend/app/routers/admin.py`
- HOD router: `backend/app/routers/hod.py`
- Faculty router: `backend/app/routers/faculty.py`
- Meta catalog router: `backend/app/routers/meta.py`
- Seed file: `backend/seed.py`
- Frontend routes: `frontend/src/main.jsx`
- Login page: `frontend/src/pages/LoginPage.jsx`
- Admin users page: `frontend/src/pages/admin/AdminUsersPage.jsx`
- Admin analytics page: `frontend/src/pages/admin/AdminAnalyticsPage.jsx`
- HOD assignments page: `frontend/src/pages/hod/HodAssignmentsPage.jsx`
- HOD analytics page: `frontend/src/pages/hod/HodAnalyticsPage.jsx`
- Faculty attendance page: `frontend/src/pages/faculty/FacultyAttendancePage.jsx`
- Faculty marks page: `frontend/src/pages/faculty/FacultyMarksPage.jsx`
- Faculty analytics page: `frontend/src/pages/faculty/FacultyAnalyticsPage.jsx`
- Student dashboard: `frontend/src/pages/student/StudentDashboard.jsx`

## Recommended Test Flow

1. Login as HOD and assign faculty using the simplified assignment page
2. Login as Faculty and create an attendance session
3. Mark attendance and finalize the session
4. Enter marks manually or via bulk upload
5. Login as Admin and bulk upload role-specific users
6. Upload SEE marks manually or via bulk upload
7. Login as Student and verify dashboard updates
8. Open analytics pages for Admin, HOD, and Faculty
