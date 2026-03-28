# Seeded Data Reference

This file reflects the current `backend/seed.py` dataset.

## Core Accounts

- Admin: `admin@eduweave.com` / `Admin@123`
- CSE HOD: `csehod@example.com` / `hod@123`
- ECE HOD: `ecehod@example.com` / `hod@123`
- ME HOD: `mehod@example.com` / `hod@123`

## Faculty Quick Login Examples

- `arjuncse@example.com` / `Faculty@123`
- `pranavece@example.com` / `Faculty@123`
- `vikramme@example.com` / `Faculty@123`

## Student Quick Login Examples

- `studentaaravcse@example.com` / `Student@123`
- `studentomece@example.com` / `Student@123`
- `studentdeepme@example.com` / `Student@123`

## Departments / Branches

| Code | Department | HOD Login |
| --- | --- | --- |
| CSE | Computer Science and Engineering | `csehod@example.com` |
| ECE | Electronics and Communication Engineering | `ecehod@example.com` |
| ME | Mechanical Engineering | `mehod@example.com` |

## Seed Structure

Each department includes:

- 1 HOD
- 6 faculty members
- 3 sections: `A`, `B`, `C`
- 4 subjects
- 6 students in Section `A`
- 6 students in Section `B`
- 4 students in Section `C`

## Demo Space Built Into The Seed

The seed intentionally leaves visible room for live demos:

- only 2 assignments are pre-created per department
- Section `C` is left unassigned in every department
- multiple subjects remain unassigned in every department
- several faculty remain unassigned in every department

This gives clear demo space for HOD assignment, faculty workflows, and analytics before and after changes.

## Analytics Shape

The seeded data is intentionally varied so analytics look believable:

- Section `A` performs strongest and has better attendance
- Section `B` is mixed and mid-range
- Section `C` has lower marks and lower attendance risk
- some students are eligible for SEE and some are blocked
- pass/fail splits are visible once SEE is present

## Email and Password Rules

- Admin stays fixed as `admin@eduweave.com` / `Admin@123`
- HOD emails follow: `{dept}hod@example.com`
- HOD password is always `hod@123`
- Faculty emails follow: `{firstname}{dept}@example.com`
- Faculty password is always `Faculty@123`
- Student emails follow: `student{firstname}{dept}@example.com`
- Student password is always `Student@123`

## Seeded Section Mapping

| Section ID | Department | Section |
| --- | --- | --- |
| 1 | CSE | A |
| 2 | CSE | B |
| 3 | CSE | C |
| 4 | ECE | A |
| 5 | ECE | B |
| 6 | ECE | C |
| 7 | ME | A |
| 8 | ME | B |
| 9 | ME | C |

## Seeded Subject Mapping

| Subject ID | Code | Subject |
| --- | --- | --- |
| 1 | CSE501 | Database Management Systems |
| 2 | CSE502 | Operating Systems |
| 3 | CSE503 | Computer Networks |
| 4 | CSE504 | Cloud Application Engineering |
| 5 | ECE501 | Digital Signal Processing |
| 6 | ECE502 | Microcontrollers |
| 7 | ECE503 | VLSI Design |
| 8 | ECE504 | Embedded Communication Systems |
| 9 | ME501 | Thermodynamics II |
| 10 | ME502 | Manufacturing Systems |
| 11 | ME503 | Fluid Machinery |
| 12 | ME504 | Industrial Automation |

## Best Test Accounts

### Admin

- `admin@eduweave.com`

### HOD

- `csehod@example.com`

### Faculty

- `arjuncse@example.com`

### Student

- `studentaaravcse@example.com`

## Full Named Reference

### HODs

| Department | Name | Email |
| --- | --- | --- |
| CSE | Dr. Meera Srinivasan | `csehod@example.com` |
| ECE | Dr. Radhika Sen | `ecehod@example.com` |
| ME | Dr. Harish Narayan | `mehod@example.com` |

### Faculty Examples

| Department | Name | Email |
| --- | --- | --- |
| CSE | Prof. Arjun Menon | `arjuncse@example.com` |
| CSE | Prof. Kavya Rao | `kavyacse@example.com` |
| ECE | Prof. Pranav Shetty | `pranavece@example.com` |
| ME | Prof. Vikram Sethi | `vikramme@example.com` |

### Student Examples

| Department | Section | Name | Email |
| --- | --- | --- | --- |
| CSE | A | Aarav Sharma | `studentaaravcse@example.com` |
| CSE | C | Rohan Verma | `studentrohancse@example.com` |
| ECE | A | Om Prakash | `studentomece@example.com` |
| ME | B | Deep Patel | `studentdeepme@example.com` |
