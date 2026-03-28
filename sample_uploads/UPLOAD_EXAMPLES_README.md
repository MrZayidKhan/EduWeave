# Upload Example Files

These sample `.xlsx` files match the current EduWeave backend validators and seeded IDs after running `python seed.py`.

## Files

- `admin_hod_upload_example.xlsx`
  Use in Admin panel -> HOD bulk upload
- `admin_faculty_upload_example.xlsx`
  Use in Admin panel -> Faculty bulk upload
- `admin_student_upload_example.xlsx`
  Use in Admin panel -> Student bulk upload
- `admin_see_upload_example.xlsx`
  Use in Admin panel -> SEE bulk upload
- `faculty_internal_marks_upload_example.xlsx`
  Use in Faculty Marks page -> bulk internal marks upload
- `faculty_attendance_upload_example.xlsx`
  Use in Faculty Attendance page -> bulk attendance upload

## Login To Use Each File

- Admin uploads: `admin@eduweave.com` / `Admin@123`
- Faculty uploads: `arjuncse@example.com` / `Faculty@123`

## Seeded IDs Used

Departments:
- `1` = CSE
- `2` = ECE
- `3` = ME

Sections:
- `1` = CSE A
- `2` = CSE B
- `3` = CSE C
- `4` = ECE A
- `5` = ECE B
- `6` = ECE C
- `7` = ME A
- `8` = ME B
- `9` = ME C

Subjects:
- `1` = Database Management Systems
- `2` = Operating Systems
- `3` = Computer Networks
- `4` = Cloud Application Engineering
- `5` = Digital Signal Processing
- `6` = Microcontrollers
- `7` = VLSI Design
- `8` = Embedded Communication Systems
- `9` = Thermodynamics II
- `10` = Manufacturing Systems
- `11` = Fluid Machinery
- `12` = Industrial Automation

Assigned faculty for the provided faculty examples:
- `arjuncse@example.com` owns `subject_id = 1`, `section_id = 1`

Student IDs used in faculty/admin academic uploads:
- `9`, `10`, `11`, `12` are seeded CSE Section A students

## Important

These files assume you have reseeded the database with the current `backend/seed.py` using:

```powershell
cd D:\MITHackathon\backend
python seed.py
```
