from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create(self, email, password, **extra):
        if not email:
            raise ValueError("E-posta zorunludur.")
        user = self.model(email=self.normalize_email(email).lower(), **extra)
        user.set_password(password)  # Django hasher (PBKDF2)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra):
        extra.setdefault("role", User.Role.CUSTOMER)
        return self._create(email, password, **extra)

    def create_superuser(self, email, password=None, **extra):
        extra.setdefault("role", User.Role.ADMIN)
        extra["is_staff"] = True
        extra["is_superuser"] = True
        return self._create(email, password, **extra)


class User(AbstractUser):
    """E-posta ile giriş yapan özel kullanıcı. Rol: Customer / Company Owner / Staff / Admin."""

    class Role(models.TextChoices):
        CUSTOMER = "customer", "Müşteri"
        COMPANY_OWNER = "company_owner", "Firma Sahibi"
        STAFF = "staff", "Personel"
        ADMIN = "admin", "Yönetici"

    username = None
    email = models.EmailField("e-posta", unique=True)
    phone = models.CharField("telefon", max_length=20, blank=True)
    birth_date = models.DateField("doğum tarihi", null=True, blank=True)
    license_date = models.DateField("ehliyet alım tarihi", null=True, blank=True)
    role = models.CharField("rol", max_length=20, choices=Role.choices, default=Role.CUSTOMER, db_index=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []
    objects = UserManager()

    def __str__(self):
        return self.email


class CompanyProfile(models.Model):
    """Firma Sahibi rolündeki kullanıcıların şirket bilgileri ve yönetici onay durumu."""

    class ApprovalStatus(models.TextChoices):
        PENDING = "pending", "Onay Bekliyor"
        APPROVED = "approved", "Onaylandı"
        REJECTED = "rejected", "Reddedildi"

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="company_profile")
    company_name = models.CharField("firma adı", max_length=150)
    tax_number = models.CharField("vergi numarası", max_length=30, blank=True)
    company_phone = models.CharField("firma telefonu", max_length=20, blank=True)
    city = models.CharField("şehir", max_length=60, blank=True)
    address = models.TextField("firma adresi", blank=True)
    description = models.TextField("firma açıklaması", blank=True)
    approval_status = models.CharField(
        "onay durumu",
        max_length=12,
        choices=ApprovalStatus.choices,
        default=ApprovalStatus.PENDING,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.company_name} ({self.user.email})"