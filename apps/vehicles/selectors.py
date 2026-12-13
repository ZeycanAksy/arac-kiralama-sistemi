from django.db.models import Avg, Count, Exists, OuterRef

from apps.reservations.models import Reservation

from .models import Vehicle


def vehicle_list():
    """N+1 önlemek için ilişkiler tek sorguda çekilir."""
    return (Vehicle.objects.select_related("category", "branch")
            .annotate(avg_rating=Avg("reviews__rating"), review_count=Count("reviews"))
            .order_by("brand", "model", "id"))  # GROUP BY'lı sorguda Meta.ordering yok sayılır; sayfalama için şart


def overlapping_reservations(start, end):
    """[start, end) aralığıyla çakışan, aracı bloke eden rezervasyonlar.

    Çakışma koşulu: mevcut.başlangıç < istenen.bitiş  VE  mevcut.bitiş > istenen.başlangıç.
    Sınır günleri çakışma sayılmaz: biri 10'unda dönüyorsa başkası 10'unda alabilir.
    """
    return Reservation.objects.filter(
        status__in=Reservation.BLOCKING_STATUSES, start_date__lt=end, end_date__gt=start)


def available_vehicles(start, end):
    """Bakımda olmayan ve aralıkta çakışan onaylı/teslim edilmiş rezervasyonu olmayan araçlar.

    Tamamı veritabanında, tek sorguda (NOT EXISTS alt sorgusu) çözülür.
    """
    conflicts = overlapping_reservations(start, end).filter(vehicle=OuterRef("pk"))
    return (vehicle_list()
            .exclude(status=Vehicle.Status.MAINTENANCE)
            .filter(~Exists(conflicts)))
