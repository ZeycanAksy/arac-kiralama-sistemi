from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import User


def _role(request):
    user = request.user
    return user.role if user and user.is_authenticated else None


class IsAdmin(BasePermission):
    message = "Bu işlem için yönetici yetkisi gerekir."

    def has_permission(self, request, view):
        return _role(request) == User.Role.ADMIN


class IsStaff(BasePermission):
    """Personel VEYA yönetici (yönetici personelin tüm yetkilerine sahiptir)."""

    message = "Bu işlem için personel yetkisi gerekir."

    def has_permission(self, request, view):
        return _role(request) in (User.Role.STAFF, User.Role.ADMIN)


class IsCustomer(BasePermission):
    message = "Bu işlem yalnızca müşteri hesaplarıyla yapılabilir."

    def has_permission(self, request, view):
        return _role(request) == User.Role.CUSTOMER


class IsOwnerOrStaff(BasePermission):
    """Nesne düzeyi: nesnenin sahibi (obj.user) ya da personel/yönetici."""

    message = "Bu kayda erişim yetkiniz yok."

    def has_object_permission(self, request, view, obj):
        if _role(request) in (User.Role.STAFF, User.Role.ADMIN):
            return True
        owner = getattr(obj, "user", obj)
        return owner == request.user


class IsAdminOrReadOnly(BasePermission):
    """Okuma herkese açık, yazma yalnızca yönetici (araç/kategori/şube için)."""

    message = "Bu işlem için yönetici yetkisi gerekir."

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return _role(request) == User.Role.ADMIN
