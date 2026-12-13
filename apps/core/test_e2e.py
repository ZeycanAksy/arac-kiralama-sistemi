"""Uçtan uca iş akışı: kayıttan yoruma kadar tüm senaryo, yalnızca HTTP üzerinden."""
from datetime import timedelta
from decimal import Decimal

from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.reservations.models import Coupon, ExtraService
from apps.vehicles.models import Category


class FullFlowTests(TestCase):
    """Seed verisi üzerinde bir müşterinin ve personelin gerçekçi akışı."""

    @classmethod
    def setUpTestData(cls):
        call_command("seed", verbosity=0)

    def setUp(self):
        cache.clear()

    def login(self, email, password):
        client = APIClient()
        res = client.post("/api/v1/auth/login", {"email": email, "password": password}, format="json")
        self.assertEqual(res.status_code, 200, res.content)
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        return client, res.data

    def test_register_to_review(self):
        today = timezone.localdate()
        start, end = today, today + timedelta(days=3)
        # Kimlikler adlarından bulunur: PostgreSQL'de otomatik kimlik sayaçları testler arasında sıfırlanmaz
        eko_id = Category.objects.get(name="Ekonomi").id
        baby_seat_id = ExtraService.objects.get(name="Bebek koltuğu").id

        # 1) kayıt + giriş
        anon = APIClient()
        reg = anon.post("/api/v1/auth/register", {
            "email": "yeni@example.com", "password": "Gizli-Parola-9!", "password2": "Gizli-Parola-9!",
            "first_name": "Yeni", "last_name": "Musteri", "birth_date": "1995-06-01",
            "license_date": "2015-06-01"}, format="json")
        self.assertEqual(reg.status_code, 201, reg.content)
        cust, tokens = self.login("yeni@example.com", "Gizli-Parola-9!")

        # 2) herkese açık müsaitlik araması (anonim de yapabilir)
        found = anon.get("/api/v1/vehicles/available", {"start": start.isoformat(), "end": end.isoformat(),
                                                         "category": eko_id, "ordering": "daily_price"})
        self.assertEqual(found.status_code, 200)
        self.assertGreater(found.data["count"], 0)
        vehicle = found.data["results"][0]
        branch_id = vehicle["branch"]["id"]

        # 3) fiyat önizleme -> rezervasyon: tutarlar birebir aynı olmalı
        body = {"vehicle": vehicle["id"], "pickup_branch": branch_id, "return_branch": branch_id,
                "start_date": start.isoformat(), "end_date": end.isoformat(),
                "extras": [{"extra_service": baby_seat_id, "quantity": 1}], "coupon_code": "HOSGELDIN10"}
        quote = cust.post("/api/v1/reservations/quote", body, format="json")
        self.assertEqual(quote.status_code, 200, quote.content)
        res = cust.post("/api/v1/reservations", body, format="json")
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(res.data["total_price"], quote.data["total_price"])
        self.assertEqual(res.data["status"], "pending")
        rid = res.data["id"]
        daily = Decimal(vehicle["daily_price"])
        subtotal = daily * 3 + Decimal("80") * 3          # 3 gün + bebek koltuğu (günlük 80)
        self.assertEqual(Decimal(res.data["total_price"]), subtotal - subtotal * Decimal("0.10"))

        # 4) ödeme
        pay = cust.post(f"/api/v1/reservations/{rid}/pay", {
            "method": "card", "card_number": "4242424242424242", "card_expiry": "12/99", "card_cvv": "123"},
            format="json")
        self.assertEqual(pay.status_code, 200, pay.content)
        self.assertEqual(pay.data["amount"], res.data["total_price"])

        # 5) personel: onayla -> teslim et -> iade al
        staff, _ = self.login("staff@example.com", "Staff12345!")
        self.assertEqual(staff.post(f"/api/v1/reservations/{rid}/approve").data["status"], "approved")
        self.assertEqual(staff.post(f"/api/v1/reservations/{rid}/deliver").data["status"], "delivered")
        km_before = anon.get(f"/api/v1/vehicles/{vehicle['id']}").data["mileage"]
        done = staff.post(f"/api/v1/reservations/{rid}/return", {"return_km": km_before + 450, "damage_note": "Yok"},
                          format="json")
        self.assertEqual(done.data["status"], "completed")
        self.assertTrue(done.data["is_paid"])
        after = anon.get(f"/api/v1/vehicles/{vehicle['id']}").data
        self.assertEqual(after["status"], "available")
        self.assertEqual(after["mileage"], km_before + 450)  # iade, aracın kilometresini günceller

        # 6) müşteri yorum yapar; araç puanı güncellenir; ikinci yorum reddedilir
        review = cust.post(f"/api/v1/vehicles/{vehicle['id']}/reviews", {"rating": 5, "comment": "Harika"},
                           format="json")
        self.assertEqual(review.status_code, 201, review.content)
        again = cust.post(f"/api/v1/vehicles/{vehicle['id']}/reviews", {"rating": 1}, format="json")
        self.assertEqual(again.status_code, 409)
        self.assertEqual(anon.get(f"/api/v1/vehicles/{vehicle['id']}").data["avg_rating"], 5.0)
        self.assertEqual(anon.get(f"/api/v1/vehicles/{vehicle['id']}/reviews").data["count"], 1)

        # 7) admin paneli: gelir ve en çok kiralanan araç
        admin, _ = self.login("admin@example.com", "Admin12345!")
        dash = admin.get("/api/v1/admin/dashboard").data
        self.assertEqual(Decimal(dash["monthly_revenue"]), Decimal(res.data["total_price"]))
        # Seed'deki demo yorumların tamamlanmış kiralamaları da sayılır; bizim araç listede olmalı
        top = {t["id"]: t["rental_count"] for t in dash["top_rented_vehicles"]}
        self.assertEqual(top.get(vehicle["id"]), 1)
        self.assertEqual(Coupon.objects.get(code="HOSGELDIN10").used_count, 1)

        # 8) çıkış: refresh token artık kullanılamaz
        self.assertEqual(cust.post("/api/v1/auth/logout", {"refresh": tokens["refresh"]}, format="json").status_code,
                         204)
        self.assertEqual(anon.post("/api/v1/auth/refresh", {"refresh": tokens["refresh"]}, format="json").status_code,
                         401)

    def test_seed_is_idempotent_and_users_work(self):
        call_command("seed", verbosity=0)
        # Giriş yapılabilen 3 hesap + parolasız demo yorumcular; tekrar çalıştırınca çoğalmaz
        before = User.objects.count()
        call_command("seed", verbosity=0)
        self.assertEqual(User.objects.count(), before)
        self.assertEqual(User.objects.filter(email__in=["admin@example.com", "staff@example.com", "customer@example.com"]).count(), 3)
        for email, pwd in (("admin@example.com", "Admin12345!"), ("staff@example.com", "Staff12345!"),
                           ("customer@example.com", "Customer12345!")):
            self.login(email, pwd)


class SchemaTests(TestCase):
    def test_docs_and_schema_public_and_complete(self):
        client = APIClient()
        self.assertEqual(client.get("/api/docs").status_code, 200)
        res = client.get("/api/schema", HTTP_ACCEPT="application/vnd.oai.openapi+json")
        self.assertEqual(res.status_code, 200)
        paths = res.json()["paths"]
        for p in ("/api/v1/auth/login", "/api/v1/vehicles/available", "/api/v1/reservations/quote",
                  "/api/v1/reservations/{id}/pay", "/api/v1/admin/dashboard", "/api/v1/contact"):
            self.assertIn(p, paths)
        # her işlemin özeti (summary) olmalı
        missing = [(p, m) for p, ops in paths.items() for m, op in ops.items()
                   if isinstance(op, dict) and not op.get("summary")]
        self.assertEqual(missing, [])
