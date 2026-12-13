from drf_spectacular.utils import OpenApiExample, extend_schema, extend_schema_view
from rest_framework import generics, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.core.exceptions import ConflictError

from . import services
from .models import CompanyProfile, User
from .permissions import IsAdmin
from .serializers import (
    AdminUserUpdateSerializer,
    ChangePasswordSerializer,
    LoginSerializer,
    LogoutSerializer,
    MeUpdateSerializer,
    RegisterSerializer,
    UserSerializer,
)


class LoginThrottle(AnonRateThrottle):
    scope = "login"


class RefreshThrottle(AnonRateThrottle):
    scope = "refresh"


class RegisterThrottle(AnonRateThrottle):
    scope = "register"


@extend_schema(
    tags=["Auth"],
    summary="E-posta eşleştirme kontrolü",
    description="Kayıt formunda girilen e-posta sistemde varsa mevcut profil özetini döner.",
)
class CheckEmailView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = (request.data.get("email") or "").lower().strip()
        if not email:
            return Response({"exists": False})
        user = User.objects.filter(email__iexact=email).select_related("company_profile").first()
        if not user:
            return Response({"exists": False})
        company = getattr(user, "company_profile", None)
        return Response({
            "exists": True,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "phone": user.phone,
            "role": user.role,
            "has_company": company is not None,
            "company_name": company.company_name if company else "",
            "tax_number": company.tax_number if company else "",
            "company_phone": company.company_phone if company else "",
            "city": company.city if company else "",
            "address": company.address if company else "",
            "description": company.description if company else "",
        })


@extend_schema(
    tags=["Auth"],
    summary="Kayıt (Light & Firma Sahibi)",
    description="E-posta, parola ve rol ile kayıt oluşturur. Mevcut e-posta varsa parola doğrulanarak bilgiler birleştirilir.",
)
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]
    throttle_classes = [RegisterThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


@extend_schema(
    tags=["Auth"],
    summary="Giriş (herkese açık)",
    description="E-posta + parola ile `access` ve `refresh` JWT döner.",
    examples=[
        OpenApiExample(
            "İstek",
            value={"email": "customer@example.com", "password": "Customer12345!"},
            request_only=True,
        )
    ],
)
class LoginView(TokenObtainPairView):
    serializer_class = LoginSerializer
    permission_classes = [AllowAny]
    throttle_classes = [LoginThrottle]


@extend_schema(
    tags=["Auth"],
    summary="Access token yenile (herkese açık)",
    description="Geçerli `refresh` ile yeni `access` (ve rotasyonla yeni `refresh`) döner.",
)
class RefreshView(TokenRefreshView):
    permission_classes = [AllowAny]
    throttle_classes = [RefreshThrottle]


@extend_schema(
    tags=["Auth"],
    summary="Çıkış",
    request=LogoutSerializer,
    responses={204: None},
    description="Gönderilen refresh token'ı kara listeye alır.",
)
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            services.blacklist_refresh_token(serializer.validated_data["refresh"])
        except services.InvalidRefreshToken:
            return Response(
                {"detail": "Refresh token geçersiz veya süresi dolmuş.", "code": "invalid_token", "errors": {}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)


@extend_schema(tags=["Auth"])
class MeView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(summary="Kendi profilim", responses=UserSerializer)
    def get(self, request):
        return Response(UserSerializer(request.user).data)

    @extend_schema(
        summary="Profilimi güncelle",
        request=MeUpdateSerializer,
        responses=UserSerializer,
    )
    def patch(self, request):
        serializer = MeUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data)


@extend_schema(
    tags=["Auth"],
    summary="Parola değiştir",
    request=ChangePasswordSerializer,
    responses={204: None},
)
class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        services.change_password(request.user, serializer.validated_data["new_password"])
        return Response(status=status.HTTP_204_NO_CONTENT)


@extend_schema_view(
    list=extend_schema(summary="Kullanıcı listesi", description="Yetki: Admin."),
    retrieve=extend_schema(summary="Kullanıcı detayı", description="Yetki: Admin."),
    partial_update=extend_schema(
        summary="Rol değiştir / pasife al",
        request=AdminUserUpdateSerializer,
        responses=UserSerializer,
    ),
)
@extend_schema(tags=["Admin"])
class AdminUserViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = User.objects.select_related("company_profile").order_by("-date_joined")
    permission_classes = [IsAdmin]
    filterset_fields = ["role", "is_active"]
    search_fields = ["email", "first_name", "last_name", "company_profile__company_name"]
    ordering_fields = ["date_joined", "email"]
    http_method_names = ["get", "patch", "head", "options"]

    def get_serializer_class(self):
        return AdminUserUpdateSerializer if self.action == "partial_update" else UserSerializer

    def partial_update(self, request, *args, **kwargs):
        user = self.get_object()
        serializer = AdminUserUpdateSerializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        new_role = serializer.validated_data.get("role", user.role)
        new_active = serializer.validated_data.get("is_active", user.is_active)
        if user.pk == request.user.pk and (new_role != User.Role.ADMIN or not new_active):
            raise ConflictError(
                "Kendi yönetici yetkinizi kaldıramaz veya hesabınızı pasife alamazsınız.",
                code="self_demotion",
            )
        serializer.save()
        user.is_staff = user.role == User.Role.ADMIN
        user.save(update_fields=["is_staff"])
        if not user.is_active:
            services.revoke_all_tokens(user)
        return Response(UserSerializer(user).data)

    @extend_schema(summary="Firma sahibi başvurusunu onayla/reddet", responses=UserSerializer)
    @action(detail=True, methods=["patch"], url_path="company-approval")
    def company_approval(self, request, pk=None):
        user = self.get_object()
        company = getattr(user, "company_profile", None)
        if not company:
            return Response(
                {"detail": "Bu kullanıcıya ait firma profili bulunamadı."},
                status=status.HTTP_404_NOT_FOUND,
            )
        decision = request.data.get("approval_status")
        if decision not in (CompanyProfile.ApprovalStatus.APPROVED, CompanyProfile.ApprovalStatus.REJECTED):
            return Response(
                {"detail": "Geçerli bir onay durumu gönderin (approved veya rejected)."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        company.approval_status = decision
        company.save(update_fields=["approval_status"])
        return Response(UserSerializer(user).data)