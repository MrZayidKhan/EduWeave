# Local Setup Guide

This guide is for Windows PowerShell and uses:

- Python 3.10.0
- PostgreSQL
- Node.js

Workspace root:

- `D:\MITHackathon`

## 1. Install Python 3.10.0

### Step 1: Download Python 3.10.0

Download Python 3.10.0 from the official Python releases page.

During installation:

- enable `Add python.exe to PATH`
- choose standard installation

### Step 2: Verify Python

Open PowerShell and run:

```powershell
python --version
```

Expected output:

```powershell
Python 3.10.0
```

If `python` is not recognized, close and reopen PowerShell.

## 2. Install Node.js

Install a current LTS version of Node.js.

After installation, verify:

```powershell
node --version
npm --version
```

## 3. Install PostgreSQL

Install PostgreSQL and remember:

- postgres username
- postgres password
- default port, usually `5432`

### Verify PostgreSQL CLI

If `psql` is available in PATH, test:

```powershell
psql --version
```

If `psql` is not recognized, add PostgreSQL `bin` folder to PATH or use pgAdmin.

## 4. Create the Database

Open PowerShell and run:

```powershell
psql -U postgres
```

Enter your postgres password.

Inside PostgreSQL shell, run:

```sql
CREATE DATABASE eduweave;
\q
```

## 5. Backend Setup

### Step 1: Go to backend folder

```powershell
cd D:\MITHackathon\backend
```

### Step 2: Create virtual environment with Python 3.10

```powershell
python -m venv .venv
```

### Step 3: Activate virtual environment

```powershell
.\.venv\Scripts\Activate.ps1
```

After activation, your prompt should show `(.venv)`.

### Step 4: Install backend dependencies

```powershell
pip install --upgrade pip
pip install -r requirements.txt
```

### Step 5: Create backend environment file

```powershell
Copy-Item .env.example .env
```

### Step 6: Edit backend `.env`

Open `D:\MITHackathon\backend\.env` and set values like this:

```env
DATABASE_URL=postgresql+psycopg2://postgres:your_password@localhost:5432/eduweave
JWT_SECRET=change-me-to-a-secure-value
```

Replace `your_password` with your actual PostgreSQL password.

### Step 7: Seed the database

```powershell
python seed.py
```

### Step 8: Start backend server

```powershell
uvicorn app.main:app --reload
```

### Step 9: Verify backend

Open these URLs:

- [http://127.0.0.1:8000](http://127.0.0.1:8000)
- [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

## 6. Frontend Setup

Open a new PowerShell window.

### Step 1: Go to frontend folder

```powershell
cd D:\MITHackathon\frontend
```

### Step 2: Install frontend dependencies

```powershell
npm install
```

### Step 3: Create frontend environment file

```powershell
Copy-Item .env.example .env
```

### Step 4: Edit frontend `.env`

Set:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### Step 5: Start frontend

```powershell
npm run dev
```

### Step 6: Open frontend

Open:

- [http://127.0.0.1:5173](http://127.0.0.1:5173)

## 7. Full Run Order

Follow this exact order.

### Terminal 1: Backend

```powershell
cd D:\MITHackathon\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
python seed.py
uvicorn app.main:app --reload
```

### Terminal 2: Frontend

```powershell
cd D:\MITHackathon\frontend
npm install
Copy-Item .env.example .env
npm run dev
```

## 8. Login Accounts After Seed

See [SEEDED_DATA.md](./SEEDED_DATA.md) for the latest dataset.

Quick examples:

- Admin: `admin@eduweave.com` / `Admin@123`
- HOD: `hod.cse@eduweave.com` / `Hod@12345`
- Faculty: `faculty.cse.arjun.menon@eduweave.com` / `Faculty@123`
- Student: `student.cse.a1.aarav.sharma@eduweave.com` / `Student@123`

## 9. Basic Verification Checklist

After both servers are running:

1. Login as HOD
2. Assign faculty using the HOD page
3. Login as Faculty
4. Create attendance session
5. Mark attendance
6. Finalize attendance session
7. Enter marks or upload marks file
8. Login as Admin
9. Create users or upload role-specific Excel files
10. Upload SEE marks
11. Login as Student
12. Verify attendance, marks, eligibility, final result, SGPA, and CGPA
13. Open analytics pages for Admin, HOD, and Faculty

## 10. If Something Fails

### Backend dependency error

Run:

```powershell
pip install -r requirements.txt
```

### Database connection error

Check:

- PostgreSQL is running
- database `eduweave` exists
- `DATABASE_URL` in `.env` is correct

### Frontend network error

Check:

- backend is running on `127.0.0.1:8000`
- frontend `.env` has `VITE_API_BASE_URL=http://127.0.0.1:8000`
- backend CORS is active

### Seed mismatch

Reseed the database:

```powershell
cd D:\MITHackathon\backend
.\.venv\Scripts\Activate.ps1
python seed.py
```

## 11. Important Notes

- Because the attendance session model and assignment rules changed, reseed the database whenever you want a clean test state.
- Keep backend and frontend in separate PowerShell windows.
- Always activate the backend virtual environment before running backend commands.
