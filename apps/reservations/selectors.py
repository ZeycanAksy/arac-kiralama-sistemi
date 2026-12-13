from django.db.models import Exists, OuterRef, Prefetch

from .models import Payment, Reservation, ReservationExtra


def reservation_queryset(user=None):
    """Müşteri yalnızca KENDİ rezervasyonlarını görür (başkasınınki 404 döner); personel/yönetici hepsini."""
    qs = (Reservation.objects
          .select_related("user", "vehicle", "pickup_branch", "return_branch", "coupon")
          .prefetch_related(Prefetch("reservation_extras",
                                     queryset=ReservationExtra.objects.select_related("extra_service")))
          .annotate(is_paid=Exists(Payment.objects.filter(reservation=OuterRef("pk"),
                                                          status=Payment.Status.SUCCESS))))
    if user is not None and user.role == "customer":
        qs = qs.filter(user=user)
    return qs
