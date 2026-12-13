from datetime import date


def years_between(start: date, end: date) -> int:
    """Tam yıl farkı (yaş hesabı gibi): doğum günü gelmediyse bir eksik."""
    return end.year - start.year - ((end.month, end.day) < (start.month, start.day))
