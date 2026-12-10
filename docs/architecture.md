# EduWeave architecture

```mermaid
flowchart LR
    Browser[React + Vite frontend] -->|JSON over HTTP| API[FastAPI API]
    API --> Auth[JWT auth + role checks]
    API --> Rules[Academic rules and eligibility]
    API --> Services[Analytics, reports, audit, uploads]
    Services --> DB[(SQLite by default\nPostgreSQL supported)]
    Browser --> Motion[Framer Motion UI transitions]
```

## Request flow

1. A user signs in through the React client.
2. FastAPI returns a short-lived JWT; subsequent requests send it as a Bearer token.
3. Role dependencies protect admin, HOD, faculty, and student routes.
4. Services apply attendance, internal-mark, SEE eligibility, pass/fail, SGPA, and CGPA rules.
5. The frontend renders role-specific dashboards, animated cards, charts, alerts, uploads, and report actions.

## Repository map

| Path | Responsibility |
| --- | --- |
| `backend/app/routers` | HTTP endpoints and authorization boundaries |
| `backend/app/services` | Business rules, analytics, reports, audit logging |
| `backend/app/models` | SQLAlchemy persistence models |
| `backend/seed.py` | Repeatable demo dataset |
| `frontend/src/pages` | Role-specific application screens |
| `frontend/src/components` | Reusable cards, charts, panels, and alerts |
| `sample_uploads` | Excel templates for bulk workflows |
