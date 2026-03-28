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

- `studentaarav@example.com` / `Student@123`
- `studentom@example.com` / `Student@123`
- `studentdeep@example.com` / `Student@123`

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
- 2 sections: `A`, `B`
- 3 subjects
- 6 students per section

## Assignment Pattern

To support the simplified HOD assignment experience, the seed intentionally starts with only a small number of active assignments:

- one subject-section assignment for Section A
- one subject-section assignment for Section B
- remaining faculty, subjects, and sections stay visible as unassigned options for HOD testing

## Email and Password Rules

- Admin stays fixed as `admin@eduweave.com` / `Admin@123`
- HOD emails follow: `{dept}hod@example.com`
- HOD password is always `hod@123`
- Faculty emails follow: `{firstname}{dept}@example.com`
- Faculty password is always `Faculty@123`
- Student emails follow: `student{firstname}@example.com`
- Student password is always `Student@123`

## Best Test Accounts

### Admin

- `admin@eduweave.com`

### HOD

- `csehod@example.com`

### Faculty

- `arjuncse@example.com`

### Student

- `studentaarav@example.com`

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
| CSE | A | Aarav Sharma | `studentaarav@example.com` |
| CSE | B | Kiran Das | `studentkiran@example.com` |
| ECE | A | Om Prakash | `studentom@example.com` |
| ME | B | Deep Patel | `studentdeep@example.com` |
