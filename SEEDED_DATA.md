# Seeded Data Reference

This file reflects the current `backend/seed.py` dataset.

## Core Accounts

- Admin: `admin@eduweave.com` / `Admin@123`
- CSE HOD: `hod.cse@eduweave.com` / `Hod@12345`
- ECE HOD: `hod.ece@eduweave.com` / `Hod@12345`
- ME HOD: `hod.me@eduweave.com` / `Hod@12345`

## Faculty Quick Login Examples

- `faculty.cse.arjun.menon@eduweave.com` / `Faculty@123`
- `faculty.ece.pranav.shetty@eduweave.com` / `Faculty@123`
- `faculty.me.vikram.sethi@eduweave.com` / `Faculty@123`

## Student Quick Login Examples

- `student.cse.a1.aarav.sharma@eduweave.com` / `Student@123`
- `student.ece.a1.om.prakash@eduweave.com` / `Student@123`
- `student.me.b1.deep.patel@eduweave.com` / `Student@123`

## Departments / Branches

- `CSE` -> Computer Science and Engineering
- `ECE` -> Electronics and Communication Engineering
- `ME` -> Mechanical Engineering

## Seed Structure

Each department includes:

- 1 HOD
- 6 faculty members
- 2 sections: `A`, `B`
- 3 subjects
- 6 students per section

## Assignment Pattern

To support the simplified HOD assignment experience, the seed intentionally starts with only a small number of active assignments:

- one subject-section assignment for Section A
- one subject-section assignment for Section B
- remaining faculty, subjects, and sections stay visible as unassigned options for HOD testing

## Important Notes

- Faculty passwords are always `Faculty@123`
- Student passwords are always `Student@123`
- Student emails follow this pattern:
  `student.<branch>.<section><index>.<full-name>@eduweave.com`
- Faculty emails follow this pattern:
  `faculty.<branch>.<full-name>@eduweave.com`

## Best Test Accounts

### Admin

- `admin@eduweave.com`

### HOD

- `hod.cse@eduweave.com`

### Faculty

- `faculty.cse.arjun.menon@eduweave.com`

### Student

- `student.cse.a1.aarav.sharma@eduweave.com`
