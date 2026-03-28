from openpyxl import load_workbook

paths = [
    r"C:\Users\khanz\OneDrive\Desktop\faculty.xlsx",
    r"C:\Users\khanz\OneDrive\Desktop\students.xlsx",
]

for path in paths:
    wb = load_workbook(path)
    ws = wb.active
    rows = list(ws.iter_rows(values_only=True))
    print(f"FILE: {path}")
    for i, row in enumerate(rows[:10], start=1):
        print(i, row)
    print("TOTAL_ROWS", len(rows))
    print()
