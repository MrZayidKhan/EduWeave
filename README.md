# EduWeave

EduWeave is a full-stack academic management system for attendance, internal assessments, ABA, SEE marks, eligibility control, pass/fail computation, SGPA/CGPA visibility, reporting, analytics, audit logging, and role-based workflows.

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

## Architecture Overview

EduWeave is split into a FastAPI backend and a React frontend.

Backend responsibilities:
- authentication and JWT validation
- role-based access control
- attendance, marks, and eligibility rules
- ownership enforcement for faculty assignments
- audit logging
- analytics aggregation
- PDF report generation
- bulk Excel processing

Frontend responsibilities:
- protected role-based routing
- role-specific dashboards
- API integration through a central Axios client
- inline alerts and clean error messaging
- analytics visualization
- report download actions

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

## Key Features

- JWT login with protected routes
- Admin role-first user creation flow
- role-specific bulk uploads for HOD, Faculty, and Student
- branch-scoped SEE bulk upload validation
- admin analytics with department, section, and faculty filters
- admin PDF reports for department, section, and faculty scopes
- HOD one-faculty to one-subject to one-section assignment flow
- HOD section analytics
- Faculty attendance session workflow with finalize lock
- Faculty internal marks entry and bulk uploads
- Faculty analytics with class averages and performance overview
- Student low-attendance alerting
- Student PDF report download
- audit logging on key write operations

## Role-Based Workflow Guide

### Admin

Admin can:
- create HOD users
- create Faculty users
- create Student users
- bulk upload users by role
- enter SEE marks manually
- upload SEE marks by selected branch
- view audit logs
- view analytics across department, section, and faculty scopes
- download analytics reports as PDF

Admin does not assign faculty to subject or section.

### HOD

HOD can:
- assign one faculty to one subject and one section
- select only unassigned faculty, subjects, and sections
- review section-level analytics

### Faculty

Faculty can:
- create attendance sessions
- load students in the assigned class
- mark attendance
- finalize attendance sessions
- enter internal marks manually
- bulk upload internal marks
- bulk upload attendance
- view section analytics for their assigned class

### Student

Student can:
- view attendance
- view marks
- view SEE eligibility
- view final result
- view SGPA and CGPA
- see low-attendance alerts when average or subject attendance drops below 75%
- download a PDF academic report

## Frontend Pages

### Admin

- `/admin` -> user management, role-specific uploads, SEE entry, SEE bulk upload with branch selector
- `/admin/analytics` -> advanced analytics and PDF report generation

### HOD

- `/hod` -> simplified assignment workflow
- `/hod/analytics` -> section analytics

### Faculty

- `/faculty/attendance` -> create session, mark attendance, finalize session
- `/faculty/marks` -> manual marks and bulk marks upload
- `/faculty/analytics` -> performance and attendance analytics

### Student

- `/student` -> dashboard, alerts, and report download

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
- `GET /admin/report`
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
- `GET /student/report`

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

UI note:
- Admin selects the branch first and the backend validates that the uploaded student and subject belong to that branch.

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

## Demo Credentials

- Admin: `admin@eduweave.com` / `Admin@123`
- CSE HOD: `csehod@example.com` / `hod@123`
- ECE HOD: `ecehod@example.com` / `hod@123`
- ME HOD: `mehod@example.com` / `hod@123`
- Faculty example: `arjuncse@example.com` / `Faculty@123`
- Student example: `studentaaravcse@example.com` / `Student@123`

See [SEEDED_DATA.md](./SEEDED_DATA.md) for more seeded examples and naming patterns.

## Seeded Data Overview

The seeded dataset includes:
- 3 departments
- 2 sections per department
- 3 subjects per department
- 1 HOD per department
- multiple faculty members per department
- multiple students per section
- seeded attendance sessions
- seeded internal marks
- seeded SEE marks for eligible records
- a limited set of active assignments so HOD can still demo unassigned combinations

Relationships:
- a department has many sections
- a department has many subjects
- a section has many students
- a faculty assignment maps one faculty to one subject and one section

## Setup and Run

Detailed setup is documented in [LOCAL_SETUP_GUIDE.md](./LOCAL_SETUP_GUIDE.md).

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

## Judge Demo Flow

1. Login as HOD and assign an unassigned faculty-subject-section combination
2. Login as Faculty and create an attendance session
3. Mark attendance and finalize the session
4. Enter marks manually or via bulk upload
5. Login as Admin and bulk upload users by role
6. Upload SEE marks manually or by branch-scoped bulk upload
7. Open Admin analytics and download a report PDF
8. Login as Student and verify alerts, marks, attendance, GPA, and report download

## Important Files

- Backend entry: `backend/app/main.py`
- Admin router: `backend/app/routers/admin.py`
- HOD router: `backend/app/routers/hod.py`
- Faculty router: `backend/app/routers/faculty.py`
- Student router: `backend/app/routers/student.py`
- Analytics service: `backend/app/services/analytics.py`
- Report service: `backend/app/services/reports.py`
- Seed file: `backend/seed.py`
- Frontend routes: `frontend/src/main.jsx`
- App shell: `frontend/src/layouts/AppShell.jsx`
- Admin analytics page: `frontend/src/pages/admin/AdminAnalyticsPage.jsx`
- Admin users page: `frontend/src/pages/admin/AdminUsersPage.jsx`
- HOD analytics page: `frontend/src/pages/hod/HodAnalyticsPage.jsx`
- Faculty analytics page: `frontend/src/pages/faculty/FacultyAnalyticsPage.jsx`
- Student dashboard: `frontend/src/pages/student/StudentDashboard.jsx`
