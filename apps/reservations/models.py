from django.conf import settings
from django.db import models
from django.db.models import F, Q


class ExtraService(models.Model):
    name = models.CharField("ad", max_length=80, unique=True)
    description = models.CharField(max_length=255, blank=True)
    price_per_day = models.DecimalField("günlük ücret", max_digits=8, decimal_places=2)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]
        constraints = [models.CheckConstraint(condition=Q(price_per_day__gt=0), name="extra_price_gt_0")]

    def __str__(self):
        return self.name


class Coupon(models.Model):
    class DiscountType(models.TextChoices):
        PERCENT = "percent", "Yüzde"
        FIXED = "fixed", "Sabit tutar"

    code = models.CharField(max_length=30, unique=True)
    discount_type = models.CharField(max_length=10, choices=DiscountType.choices)
    value = models.DecimalField(max_digits=8, decimal_places=2)
    valid_from = models.DateField()
    valid_to = models.DateField()
    is_active = models.BooleanField(default=True)
    usage_limit = models.PositiveIntegerField(null=True, blank=True, help_text="Boş = sınırsız")
    used_count = models.PositiveIntegerField(default=0)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=Q(value__gt=0), name="coupon_value_gt_0"),
            models.CheckConstraint(condition=Q(valid_to__gte=F("valid_from")), name="coupon_dates_valid"),
        ]

    def save(self, *args, **kwargs):
        self.code = self.code.upper().strip()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.code


class Reservation(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Beklemede"
        APPROVED = "approved", "Onaylandı"
        DELIVERED = "delivered", "Teslim Edildi"
        COMPLETED = "completed", "Tamamlandı"
        CANCELLED = "cancelled", "İptal"

    # Araç/şube müsaitlik ve silme kontrollerinde "aktif" sayılan durumlar.
    ACTIVE_STATUSES = ("pending", "approved", "delivered")
    # Aracı gerçekten tutan durumlar: tarih çakışması yalnızca bunlara karşı denetlenir.
    # (Beklemede olan talep aracı bloke etmez; personel onaylarken çakışma yeniden denetlenir.)
    BLOCKING_STATUSES = ("approved", "delivered")

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="reservations")
    vehicle = models.ForeignKey("vehicles.Vehicle", on_delete=models.PROTECT, related_name="reservations")
    pickup_branch = models.ForeignKey("vehicles.Branch", on_delete=models.PROTECT, related_name="pickups")
    return_branch = models.ForeignKey("vehicles.Branch", on_delete=models.PROTECT, related_name="returns")
    start_date = models.DateField("başlangıç")
    end_date = models.DateField("bitiş")
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING, db_index=True)
    coupon = models.ForeignKey(Coupon, null=True, blank=True, on_delete=models.PROTECT, related_name="reservations")
    extras = models.ManyToManyField(ExtraService, through="ReservationExtra", related_name="reservations")
    base_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    extras_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_price = models.DecimalField("toplam ücret", max_digits=10, decimal_places=2)
    return_km = models.PositiveIntegerField(null=True, blank=True)
    damage_note = models.TextField(blank=True)
    reject_reason = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.CheckConstraint(condition=Q(end_date__gt=F("start_date")), name="reservation_end_after_start"),
            models.CheckConstraint(condition=Q(total_price__gte=0), name="reservation_total_gte_0"),
        ]
        indexes = [
            models.Index(fields=["vehicle", "start_date", "end_date"]),
            models.Index(fields=["status", "start_date"]),
        ]

    def __str__(self):
        return f"#{self.pk} {self.vehicle_id} {self.start_date} -> {self.end_date}"


class ReservationExtra(models.Model):
    reservation = models.ForeignKey(Reservation, on_delete=models.CASCADE, related_name="reservation_extras")
    extra_service = models.ForeignKey(ExtraService, on_delete=models.PROTECT)
    quantity = models.PositiveSmallIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=8, decimal_places=2, help_text="Rezervasyon anındaki günlük fiyat")

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["reservation", "extra_service"], name="uniq_reservation_extra"),
            models.CheckConstraint(condition=Q(quantity__gte=1), name="reservation_extra_qty_gte_1"),
        ]


class Payment(models.Model):
    """Ödeme simülasyonu: gerçek kart verisi saklanmaz."""

    class Status(models.TextChoices):
        SUCCESS = "success", "Başarılı"
        FAILED = "failed", "Başarısız"

    class Method(models.TextChoices):
        CARD = "card", "Kredi/Banka Kartı"
        CASH = "cash", "Şubede Nakit"

    reservation = models.ForeignKey(Reservation, on_delete=models.PROTECT, related_name="payments")
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    method = models.CharField(max_length=10, choices=Method.choices, default=Method.CARD)
    status = models.CharField(max_length=10, choices=Status.choices)
    card_last4 = models.CharField(max_length=4, blank=True)
    transaction_ref = models.CharField(max_length=40, unique=True)
    paid_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-paid_at"]
        constraints = [models.CheckConstraint(condition=Q(amount__gt=0), name="payment_amount_gt_0")]


class CorporateQuoteRequest(models.Model):
    """Kurumsal kiralama sayfasından gelen B2B filo teklif talepleri."""

    class Status(models.TextChoices):
        PENDING = "pending", "İnceleniyor"
        CONTACTED = "contacted", "Teklif İletildi"
        CLOSED = "closed", "Tamamlandı"

    company_name = models.CharField("şirket / kurum adı", max_length=150)
    contact_name = models.CharField("yetkili adı soyadı", max_length=120)
    email = models.EmailField("kurumsal e-posta")
    phone = models.CharField("telefon numarası", max_length=30)
    vehicle_count = models.CharField("araç sayısı", max_length=20, default="2-5")
    rental_duration = models.CharField("kiralama süresi", max_length=20, default="6-12")
    selected_package = models.CharField("seçilen paket", max_length=100, blank=True, default="")
    notes = models.TextField("ek notlar", blank=True, default="")
    status = models.CharField("durum", max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)
    created_at = models.DateTimeField("oluşturulma tarihi", auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Kurumsal Teklif Talebi"
        verbose_name_plural = "Kurumsal Teklif Talepleri"

    def __str__(self):
        return f"{self.company_name} ({self.vehicle_count} araç - {self.rental_duration} ay)"