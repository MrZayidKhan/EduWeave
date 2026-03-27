from app.models import InternalMark


def recompute_mark(mark: InternalMark) -> InternalMark:
    mark.raw_internal = round(mark.internal1 + mark.internal2 + mark.internal3, 2)
    mark.scaled_internal = round((mark.raw_internal / 75) * 40, 2)
    mark.internal_total = round(mark.scaled_internal + mark.aba, 2)
    mark.eligible_for_see = mark.internal_total >= 20
    mark.see_scaled = round(((mark.see or 0) / 100) * 50, 2) if mark.see is not None else 0
    mark.final_total = round(mark.internal_total + mark.see_scaled, 2) if mark.see is not None else round(mark.internal_total, 2)
    mark.is_pass = mark.see is not None and mark.final_total >= 40
    return mark
