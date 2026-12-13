"""Örnek veri: 1 Admin, 1 Staff, 1 Customer, kategori, şube, 12 araç, ek hizmetler, kupon.

Kullanım: python manage.py seed   (tekrar çalıştırmak güvenlidir, kayıtlar çoğalmaz)
"""
from datetime import date, timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.reservations.models import Coupon, ExtraService, Reservation
from apps.reviews.models import Review
from apps.vehicles.models import Branch, Category, Vehicle

User = get_user_model()

USERS = [
    # email, parola, rol, ad, soyad, doğum, ehliyet
    ("admin@example.com", "Admin12345!", "admin", "Ada", "Yönetici", date(1985, 5, 1), date(2005, 6, 1)),
    ("staff@example.com", "Staff12345!", "staff", "Sena", "Personel", date(1992, 3, 12), date(2013, 4, 1)),
    ("customer@example.com", "Customer12345!", "customer", "Cem", "Müşteri", date(1995, 8, 20), date(2016, 9, 1)),
]

CATEGORIES = [
    ("Ekonomi", "Şehir içi uygun fiyatlı araçlar", 18, 0),
    ("Konfor", "Uzun yol için geniş araçlar", 21, 2),
    ("SUV", "Yüksek ve geniş araçlar", 23, 3),
    ("Premium", "Lüks segment araçlar", 25, 5),
]

BRANCHES = [
    ("İstanbul Havalimanı", "İstanbul", "İstanbul Havalimanı Dış Hatlar Gelen", "02120000001"),
    ("Kadıköy", "İstanbul", "Caferağa Mah. Moda Cd. 10", "02160000002"),
    ("Ankara Esenboğa", "Ankara", "Esenboğa Havalimanı", "03120000003"),
    ("İzmir Adnan Menderes", "İzmir", "Adnan Menderes Havalimanı", "02320000004"),
]

# marka, model, yıl, plaka, vites, yakıt, koltuk, gövde, günlük, kategori, şube
VEHICLES = [
    ("Fiat", "Egea", 2023, "34 ABC 101", "manual", "diesel", 5, "sedan", 1100, "Ekonomi", 0),
    ("Renault", "Clio", 2022, "34 ABC 102", "manual", "petrol", 5, "hatchback", 950, "Ekonomi", 1),
    ("Hyundai", "i20", 2023, "06 DEF 201", "automatic", "petrol", 5, "hatchback", 1050, "Ekonomi", 2),
    ("Toyota", "Corolla", 2023, "34 ABC 103", "automatic", "hybrid", 5, "sedan", 1500, "Konfor", 0),
    ("Volkswagen", "Passat", 2022, "06 DEF 202", "automatic", "diesel", 5, "sedan", 1800, "Konfor", 2),
    ("Skoda", "Octavia", 2023, "35 GHI 301", "automatic", "diesel", 5, "station", 1650, "Konfor", 3),
    ("Dacia", "Duster", 2022, "34 ABC 104", "manual", "diesel", 5, "suv", 1700, "SUV", 1),
    ("Nissan", "Qashqai", 2023, "35 GHI 302", "automatic", "petrol", 5, "suv", 2000, "SUV", 3),
    ("Peugeot", "3008", 2024, "06 DEF 203", "automatic", "diesel", 5, "suv", 2300, "SUV", 2),
    ("BMW", "320i", 2023, "34 ABC 105", "automatic", "petrol", 5, "sedan", 3200, "Premium", 0),
    ("Mercedes", "C200", 2024, "34 ABC 106", "automatic", "petrol", 5, "sedan", 3500, "Premium", 1),
    ("Tesla", "Model Y", 2024, "35 GHI 303", "automatic", "electric", 5, "suv", 3800, "Premium", 3),
]

# Plakaya göre örnek güncel kilometreler
MILEAGE = {
    "34 ABC 101": 18400, "34 ABC 102": 31250, "06 DEF 201": 12900, "34 ABC 103": 9800, "06 DEF 202": 44300,
    "35 GHI 301": 27600, "34 ABC 104": 38150, "35 GHI 302": 15700, "06 DEF 203": 8300, "34 ABC 105": 21500,
    "34 ABC 106": 11200, "35 GHI 303": 6400,
}

EXTRAS = [
    ("Bebek koltuğu", "0-4 yaş koltuk", 80),
    ("Ek sürücü", "İkinci sürücü tanımlaması", 150),
    ("Navigasyon", "GPS cihazı", 100),
    ("Tam kasko", "Muafiyetsiz tam koruma", 300),
]


# Demo yorumları: (yorumcu e-posta, ad, soyad, araç plakası, puan, yorum)
# Her yorum için geçmiş tarihli TAMAMLANMIŞ bir rezervasyon oluşturulur (yorum yalnızca bu durumda mümkündür).
# Yorumcu hesapların parolası yoktur (giriş yapılamaz); yalnızca vitrin için vardır.
DEMO_REVIEWS = [
    ("ayse.k@example.com", "Ayşe", "Kaya", "34 ABC 101", 5, "Araç tertemizdi, teslimat çok hızlıydı. Yakıt tüketimi de çok iyi."),
    ("mehmet.d@example.com", "Mehmet", "Demir", "34 ABC 103", 5, "Hibrit gerçekten ekonomik. Uzun yolda çok rahat ettik, kesinlikle tavsiye ederim."),
    ("elif.s@example.com", "Elif", "Sönmez", "35 GHI 302", 4, "SUV geniş ve konforluydu. Şube çalışanları çok ilgiliydi, fiyat da şeffaftı."),
    ("can.y@example.com", "Can", "Yıldız", "06 DEF 202", 4, "Ankara'da iş seyahati için ideal. Otomatik vites ve geniş bagaj çok işe yaradı."),
    ("zeynep.a@example.com", "Zeynep", "Arslan", "34 ABC 101", 4, "Fiyat/performans olarak çok başarılı. İade işlemi de saniyeler sürdü."),
]


class Command(BaseCommand):
    help = "Örnek verileri yükler."

    @transaction.atomic
    def handle(self, *args, **options):
        for email, pwd, role, first, last, birth, lic in USERS:
            user, created = User.objects.get_or_create(
                email=email,
                defaults=dict(role=role, first_name=first, last_name=last, birth_date=birth, license_date=lic,
                              is_staff=role == "admin", is_superuser=role == "admin"),
            )
            if created:
                user.set_password(pwd)
                user.save()

        cats = {}
        for name, desc, age, years in CATEGORIES:
            cats[name], _ = Category.objects.get_or_create(
                name=name, defaults=dict(description=desc, min_age=age, min_license_years=years))

        branches = []
        for name, city, address, phone in BRANCHES:
            b, _ = Branch.objects.get_or_create(name=name, defaults=dict(city=city, address=address, phone=phone))
            branches.append(b)

        for brand, model, year, plate, trans, fuel, seats, body, daily, cat, bi in VEHICLES:
            daily = Decimal(daily)
            Vehicle.objects.get_or_create(
                plate=plate,
                defaults=dict(brand=brand, model=model, year=year, transmission=trans, fuel=fuel, seats=seats,
                              body_type=body, daily_price=daily,
                              weekly_price=(daily * 6).quantize(Decimal("0.01")),    # haftada 1 gün bedava
                              monthly_price=(daily * 22).quantize(Decimal("0.01")),  # ayda ~8 gün indirim
                              category=cats[cat], branch=branches[bi], mileage=MILEAGE.get(plate, 0)),
            )
            # Önceden oluşturulmuş araçlara (kilometresi 0) örnek kilometre ver; gerçek veriyi ezmez
            Vehicle.objects.filter(plate=plate, mileage=0).update(mileage=MILEAGE.get(plate, 0))

        for name, desc, price in EXTRAS:
            ExtraService.objects.get_or_create(name=name, defaults=dict(description=desc, price_per_day=price))

        today = date.today()
        Coupon.objects.get_or_create(
            code="HOSGELDIN10",
            defaults=dict(discount_type="percent", value=10, valid_from=today, valid_to=today + timedelta(days=365)),
        )
        Coupon.objects.get_or_create(
            code="INDIRIM200",
            defaults=dict(discount_type="fixed", value=200, valid_from=today, valid_to=today + timedelta(days=365)),
        )

        self._seed_reviews(today)

        self.stdout.write(self.style.SUCCESS("Seed tamam."))
        for email, pwd, role, *_ in USERS:
            self.stdout.write(f"  {role:9} {email} / {pwd}")

    def _seed_reviews(self, today):
        """Demo yorumları: tekrar çalıştırmak güvenlidir (aynı yorum ikinci kez eklenmez)."""
        for i, (email, first, last, plate, rating, comment) in enumerate(DEMO_REVIEWS):
            vehicle = Vehicle.objects.filter(plate=plate).first()
            if vehicle is None:
                continue
            user, created = User.objects.get_or_create(
                email=email,
                defaults=dict(first_name=first, last_name=last, role="customer",
                              birth_date=date(1990, 1, 1), license_date=date(2012, 1, 1)),
            )
            if created:
                user.set_unusable_password()
                user.save()
            start = today - timedelta(days=40 + i * 9)
            reservation, _ = Reservation.objects.get_or_create(
                user=user, vehicle=vehicle, start_date=start, end_date=start + timedelta(days=4),
                defaults=dict(pickup_branch=vehicle.branch, return_branch=vehicle.branch,
                              status=Reservation.Status.COMPLETED, total_price=vehicle.daily_price * 4,
                              base_price=vehicle.daily_price * 4),
            )
            Review.objects.get_or_create(
                reservation=reservation,
                defaults=dict(user=user, vehicle=vehicle, rating=rating, comment=comment),
            )
