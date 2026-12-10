# Local setup

EduWeave is easiest to run locally with SQLite. PostgreSQL remains supported by setting `DATABASE_URL` to a PostgreSQL SQLAlchemy URL.

## Prerequisites

- Python 3.10 or 3.11
- Node.js 20+ (LTS recommended)

## 1. Start the backend

From the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python seed.py
uvicorn app.main:app --reload
```

The API and Swagger UI are available at [http://127.0.0.1:8000](http://127.0.0.1:8000) and [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

## 2. Start the frontend

Open a second terminal at the repository root:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173).

## PostgreSQL option

Create a database named `eduweave`, then set this in `backend/.env` before seeding:

```env
DATABASE_URL=postgresql+psycopg2://postgres:your_password@localhost:5432/eduweave
JWT_SECRET=replace-with-a-long-random-secret
```

Install the optional PostgreSQL driver from `backend`:

```powershell
python -m pip install -r requirements-postgres.txt
```

## Demo accounts

The seed script creates demo accounts for each role. The complete list is in [SEEDED_DATA.md](./SEEDED_DATA.md).

- Admin: `admin@eduweave.com` / `Admin@123`
- HOD: `csehod@example.com` / `hod@123`
- Faculty: `arjuncse@example.com` / `Faculty@123`
- Student: `studentaaravcse@example.com` / `Student@123`

These credentials are for local demos only. Do not use them in a deployed environment.

## Verification

```powershell
# backend
python -m compileall -q backend

# frontend
cd ..\frontend
npm run build
```

For a clean demo database, run `python seed.py` again. The seed is destructive for the configured database because it recreates the demo tables.
