from datetime import date, timedelta
from types import SimpleNamespace

from django.core.cache import cache
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import User
from .permissions import IsAdmin, IsCustomer, IsOwnerOrStaff, IsStaff

PASSWORD = "Sup3r-Gizli-Parola!"


def make_user(email="u@example.com", role=User.Role.CUSTOMER, **kw):
    return User.objects.create_user(email, PASSWORD, role=role, **kw)


def reg_payload(**over):
    data = {
        "email": "yeni@example.com", "password": PASSWORD, "password2": PASSWORD,
        "first_name": "Yeni", "last_name": "Kullanıcı", "phone": "05550000000",
        "birth_date": "1998-04-10", "license_date": "2018-05-01",
    }
    data.update(over)
    return data


class AuthTestBase(APITestCase):
    def setUp(self):
        cache.clear()  # throttle sayaçları testler arası sızmasın

    def login(self, email="u@example.com", password=PASSWORD):
        return self.client.post(reverse("auth-login"), {"email": email, "password": password}, format="json")

    def auth(self, user):
        res = self.login(user.email)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        return res.data


class RegisterTests(AuthTestBase):
    url = "/api/v1/auth/register"

    def test_register_success_and_password_hashed(self):
        res = self.client.post(self.url, reg_payload(), format="json")
        self.assertEqual(res.status_code, 201)
        self.assertNotIn("password", res.data)
        user = User.objects.get(email="yeni@example.com")
        self.assertNotEqual(user.password, PASSWORD)
        self.assertTrue(user.check_password(PASSWORD))

    def test_role_cannot_be_set_by_client(self):
        res = self.client.post(self.url, reg_payload(role="admin", is_staff=True, is_superuser=True), format="json")
        self.assertEqual(res.status_code, 201)
        user = User.objects.get(email="yeni@example.com")
        self.assertEqual(user.role, "customer")
        self.assertFalse(user.is_staff or user.is_superuser)

    def test_duplicate_email_case_insensitive(self):
        make_user("yeni@example.com")
        res = self.client.post(self.url, reg_payload(email="YENI@example.com"), format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("email", res.data["errors"])
        self.assertEqual(res.data["code"], "validation_error")

    def test_underage_rejected(self):
        young = (date.today() - timedelta(days=365 * 17)).isoformat()
        res = self.client.post(self.url, reg_payload(birth_date=young, license_date=date.today().isoformat()),
                               format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("birth_date", res.data["errors"])

    def test_license_before_age_18_rejected(self):
        res = self.client.post(self.url, reg_payload(license_date="2012-01-01"), format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("license_date", res.data["errors"])

    def test_future_license_rejected(self):
        future = (date.today() + timedelta(days=30)).isoformat()
        res = self.client.post(self.url, reg_payload(license_date=future), format="json")
        self.assertEqual(res.status_code, 400)

    def test_weak_password_rejected(self):
        res = self.client.post(self.url, reg_payload(password="12345678", password2="12345678"), format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("password", res.data["errors"])

    def test_password_mismatch(self):
        res = self.client.post(self.url, reg_payload(password2="baska-Parola-1"), format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("password2", res.data["errors"])

    def test_missing_fields_reported_per_field(self):
        res = self.client.post(self.url, {}, format="json")
        self.assertEqual(res.status_code, 400)
        for field in ("email", "password", "birth_date", "license_date"):
            self.assertIn(field, res.data["errors"])


class LoginTests(AuthTestBase):
    def test_login_returns_tokens_and_user(self):
        make_user()
        res = self.login()
        self.assertEqual(res.status_code, 200)
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)
        self.assertEqual(res.data["user"]["email"], "u@example.com")

    def test_wrong_password_and_unknown_email_same_message(self):
        make_user()
        a = self.login(password="yanlis")
        b = self.login(email="yok@example.com")
        self.assertEqual(a.status_code, 401)
        self.assertEqual(b.status_code, 401)
        self.assertEqual(a.data["detail"], b.data["detail"])
        self.assertEqual(a.data["detail"], "E-posta veya parola hatalı.")

    def test_inactive_user_cannot_login(self):
        make_user(is_active=False)
        self.assertEqual(self.login().status_code, 401)

    def test_login_throttled_after_5_attempts(self):
        make_user()
        codes = [self.login(password="yanlis").status_code for _ in range(6)]
        self.assertEqual(codes[:5], [401] * 5)
        self.assertEqual(codes[5], 429)


class TokenFlowTests(AuthTestBase):
    def test_refresh_does_not_share_login_throttle(self):
        tokens = self.auth(make_user())
        # 5 hatalı giriş giriş kovasını doldurur ...
        for _ in range(5):
            self.client.post(reverse("auth-login"), {"email": "u@example.com", "password": "yanlis"}, format="json")
        self.assertEqual(self.client.post(reverse("auth-login"), {"email": "u@example.com", "password": "x"}, format="json").status_code, 429)
        # ... ama oturum yenileme etkilenmez
        refresh = tokens["refresh"]
        for _ in range(8):
            res = self.client.post("/api/v1/auth/refresh", {"refresh": refresh}, format="json")
            self.assertEqual(res.status_code, 200)
            refresh = res.data["refresh"]

    def test_refresh_and_logout_blacklists(self):
        user = make_user()
        tokens = self.auth(user)
        res = self.client.post("/api/v1/auth/refresh", {"refresh": tokens["refresh"]}, format="json")
        self.assertEqual(res.status_code, 200)
        new_refresh = res.data["refresh"]  # rotasyon: eskisi artık geçersiz

        out = self.client.post("/api/v1/auth/logout", {"refresh": new_refresh}, format="json")
        self.assertEqual(out.status_code, 204)
        again = self.client.post("/api/v1/auth/refresh", {"refresh": new_refresh}, format="json")
        self.assertEqual(again.status_code, 401)

    def test_logout_requires_auth_and_valid_token(self):
        self.assertEqual(self.client.post("/api/v1/auth/logout", {"refresh": "x"}, format="json").status_code, 401)
        self.auth(make_user())
        res = self.client.post("/api/v1/auth/logout", {"refresh": "gecersiz"}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.data["code"], "invalid_token")


class MeTests(AuthTestBase):
    def test_me_requires_auth_with_unified_error(self):
        res = self.client.get("/api/v1/auth/me")
        self.assertEqual(res.status_code, 401)
        self.assertEqual(set(res.data), {"detail", "code", "errors"})

    def test_get_and_patch_me(self):
        user = make_user(birth_date=date(1990, 1, 1), license_date=date(2012, 1, 1))
        self.auth(user)
        self.assertEqual(self.client.get("/api/v1/auth/me").data["email"], user.email)
        res = self.client.patch("/api/v1/auth/me", {"phone": "05551112233", "email": "hack@x.com", "role": "admin"},
                                format="json")
        self.assertEqual(res.status_code, 200)
        user.refresh_from_db()
        self.assertEqual(user.phone, "05551112233")
        self.assertEqual(user.email, "u@example.com")
        self.assertEqual(user.role, "customer")

    def test_patch_me_validates_age(self):
        self.auth(make_user())
        young = (date.today() - timedelta(days=365 * 10)).isoformat()
        res = self.client.patch("/api/v1/auth/me", {"birth_date": young}, format="json")
        self.assertEqual(res.status_code, 400)


class ChangePasswordTests(AuthTestBase):
    url = "/api/v1/auth/change-password"

    def test_change_password_success_invalidates_refresh(self):
        user = make_user()
        tokens = self.auth(user)
        res = self.client.post(self.url, {"old_password": PASSWORD, "new_password": "Yepyeni-Parola-9!"},
                               format="json")
        self.assertEqual(res.status_code, 204)
        self.assertEqual(self.login(password="Yepyeni-Parola-9!").status_code, 200)
        r = self.client.post("/api/v1/auth/refresh", {"refresh": tokens["refresh"]}, format="json")
        self.assertEqual(r.status_code, 401)

    def test_wrong_old_password(self):
        self.auth(make_user())
        res = self.client.post(self.url, {"old_password": "yanlis", "new_password": "Yepyeni-Parola-9!"},
                               format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("old_password", res.data["errors"])

    def test_weak_new_password(self):
        self.auth(make_user())
        res = self.client.post(self.url, {"old_password": PASSWORD, "new_password": "123"}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("new_password", res.data["errors"])


class PermissionClassTests(AuthTestBase):
    def req(self, user):
        return SimpleNamespace(user=user, method="GET")

    def test_role_permissions(self):
        c, s, a = make_user("c@x.com"), make_user("s@x.com", User.Role.STAFF), make_user("a@x.com", User.Role.ADMIN)
        self.assertTrue(IsCustomer().has_permission(self.req(c), None))
        self.assertFalse(IsCustomer().has_permission(self.req(s), None))
        self.assertTrue(IsStaff().has_permission(self.req(s), None))
        self.assertTrue(IsStaff().has_permission(self.req(a), None))
        self.assertFalse(IsStaff().has_permission(self.req(c), None))
        self.assertTrue(IsAdmin().has_permission(self.req(a), None))
        self.assertFalse(IsAdmin().has_permission(self.req(s), None))

    def test_owner_or_staff_object_permission(self):
        owner, other = make_user("o@x.com"), make_user("t@x.com")
        staff = make_user("s@x.com", User.Role.STAFF)
        obj = SimpleNamespace(user=owner)
        perm = IsOwnerOrStaff()
        self.assertTrue(perm.has_object_permission(self.req(owner), None, obj))
        self.assertTrue(perm.has_object_permission(self.req(staff), None, obj))
        self.assertFalse(perm.has_object_permission(self.req(other), None, obj))
