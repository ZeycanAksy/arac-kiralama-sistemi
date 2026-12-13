from datetime import date

from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from apps.core.utils import years_between

from .models import CompanyProfile, User

MIN_AGE = 18


class ProfileValidationMixin:
    """Doğum tarihi / ehliyet tarihi kuralları (yalnızca müşteri rolü için uygulanır)."""

    def _is_customer(self):
        return getattr(self.instance, "role", User.Role.CUSTOMER) == User.Role.CUSTOMER

    def validate_birth_date(self, value):
        if not self._is_customer() or value is None:
            return value
        if years_between(value, date.today()) < MIN_AGE:
            raise serializers.ValidationError(f"Kayıt için en az {MIN_AGE} yaşında olmalısınız.")
        if value.year < 1900:
            raise serializers.ValidationError("Geçerli bir doğum tarihi giriniz.")
        return value

    def validate_license_date(self, value):
        if not self._is_customer() or value is None:
            return value
        if value > date.today():
            raise serializers.ValidationError("Ehliyet tarihi gelecekte olamaz.")
        return value

    def validate(self, attrs):
        attrs = super().validate(attrs)
        if not self._is_customer():
            attrs.pop("birth_date", None)
            attrs.pop("license_date", None)
            return attrs

        birth = attrs.get("birth_date", getattr(self.instance, "birth_date", None))
        lic = attrs.get("license_date", getattr(self.instance, "license_date", None))
        if birth and lic and years_between(birth, lic) < MIN_AGE:
            raise serializers.ValidationError(
                {"license_date": ["Ehliyet tarihi, 18. yaş gününden önce olamaz."]}
            )
        return attrs


class CompanyProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyProfile
        fields = [
            "id",
            "company_name",
            "tax_number",
            "company_phone",
            "city",
            "address",
            "description",
            "approval_status",
            "created_at",
        ]
        read_only_fields = ["id", "approval_status", "created_at"]


class UserSerializer(serializers.ModelSerializer):
    """Salt okunur kullanıcı çıktısı (parola asla dönmez, firma profili dahildir)."""

    company_profile = CompanyProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "phone",
            "birth_date",
            "license_date",
            "role",
            "company_profile",
            "is_active",
            "date_joined",
        ]
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    """
    Light Kayıt + E-posta Eşleştirme + Koşullu Firma Sahibi Kaydı:
    - Temel alanlar: email, password, role (customer | company_owner)
    - Mevcut e-posta varsa parola doğrulanır ve bilgiler mevcut kullanıcıyla birleştirilir.
    - Rol 'company_owner' ise geniş firma bilgileri alınıp yönetici onayına (pending) düşer.
    """

    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, style={"input_type": "password"})
    role = serializers.ChoiceField(
        choices=[User.Role.CUSTOMER, User.Role.COMPANY_OWNER],
        default=User.Role.CUSTOMER,
    )
    first_name = serializers.CharField(required=False, allow_blank=True, default="")
    last_name = serializers.CharField(required=False, allow_blank=True, default="")
    phone = serializers.CharField(required=False, allow_blank=True, default="")

    # Firma Sahibi seçildiğinde kullanılan geniş alanlar
    company_name = serializers.CharField(required=False, allow_blank=True, default="")
    tax_number = serializers.CharField(required=False, allow_blank=True, default="")
    company_phone = serializers.CharField(required=False, allow_blank=True, default="")
    city = serializers.CharField(required=False, allow_blank=True, default="")
    address = serializers.CharField(required=False, allow_blank=True, default="")
    description = serializers.CharField(required=False, allow_blank=True, default="")

    def validate(self, attrs):
        email = attrs["email"].lower().strip()
        attrs["email"] = email
        role = attrs.get("role", User.Role.CUSTOMER)
        password = attrs["password"]

        if role == User.Role.COMPANY_OWNER and not attrs.get("company_name", "").strip():
            raise serializers.ValidationError({"company_name": ["Firma sahibi kaydı için firma adı zorunludur."]})

        existing_user = User.objects.filter(email__iexact=email).first()
        if existing_user:
            # Mevcut kullanıcı varsa parolayı doğrula; eşleşiyorsa birleştirmeye izin ver
            if not existing_user.check_password(password):
                raise serializers.ValidationError(
                    {"email": ["Bu e-posta zaten kayıtlı. Mevcut hesabınızla birleştirmek için doğru parolanızı girin."]}
                )
            attrs["_existing_user"] = existing_user
        else:
            candidate = User(
                email=email,
                first_name=attrs.get("first_name", ""),
                last_name=attrs.get("last_name", ""),
            )
            try:
                validate_password(password, candidate)
            except Exception as exc:
                raise serializers.ValidationError({"password": list(exc.messages)})

        return attrs

    @transaction.atomic
    def create(self, validated_data):
        existing_user = validated_data.pop("_existing_user", None)
        role = validated_data.pop("role", User.Role.CUSTOMER)
        password = validated_data.pop("password")

        company_fields = {
            "company_name": validated_data.pop("company_name", "").strip(),
            "tax_number": validated_data.pop("tax_number", "").strip(),
            "company_phone": validated_data.pop("company_phone", "").strip(),
            "city": validated_data.pop("city", "").strip(),
            "address": validated_data.pop("address", "").strip(),
            "description": validated_data.pop("description", "").strip(),
        }

        if existing_user:
            user = existing_user
            # Eksik kullanıcı bilgilerini tamamla ve rolü güncelle
            if validated_data.get("first_name") and not user.first_name:
                user.first_name = validated_data["first_name"]
            if validated_data.get("last_name") and not user.last_name:
                user.last_name = validated_data["last_name"]
            if validated_data.get("phone") and not user.phone:
                user.phone = validated_data["phone"]
            if role == User.Role.COMPANY_OWNER and user.role != User.Role.ADMIN:
                user.role = User.Role.COMPANY_OWNER
            user.save()
        else:
            user = User.objects.create_user(
                email=validated_data["email"],
                password=password,
                role=role,
                first_name=validated_data.get("first_name", ""),
                last_name=validated_data.get("last_name", ""),
                phone=validated_data.get("phone", ""),
            )

        if role == User.Role.COMPANY_OWNER:
            CompanyProfile.objects.update_or_create(
                user=user,
                defaults={
                    **company_fields,
                    "approval_status": CompanyProfile.ApprovalStatus.PENDING,
                },
            )

        return user


class MeUpdateSerializer(ProfileValidationMixin, serializers.ModelSerializer):
    """Profil güncelleme: e-posta ve rol bu uçtan değiştirilemez."""

    class Meta:
        model = User
        fields = ["first_name", "last_name", "phone", "birth_date", "license_date"]


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)

    def validate_old_password(self, value):
        if not self.context["request"].user.check_password(value):
            raise serializers.ValidationError("Mevcut parola hatalı.")
        return value

    def validate_new_password(self, value):
        try:
            validate_password(value, self.context["request"].user)
        except Exception as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class LoginSerializer(TokenObtainPairSerializer):
    """Hatalı e-posta ve hatalı parola için AYNI mesaj: hesap varlığı sızdırılmaz."""

    default_error_messages = {"no_active_account": "E-posta veya parola hatalı."}

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    """Admin yalnızca rol ve aktiflik değiştirebilir."""

    class Meta:
        model = User
        fields = ["role", "is_active"]