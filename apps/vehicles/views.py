from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import CompanyProfile, User
from apps.accounts.permissions import IsAdmin

from . import selectors, services
from .filters import AvailableVehicleFilter, VehicleFilter
from .models import Branch, Category, Vehicle
from .serializers import (
    AvailabilityQuerySerializer,
    BranchSerializer,
    CategorySerializer,
    VehicleSerializer,
)

READ_ACTIONS = ("list", "retrieve", "available")


class PublicReadAdminWriteViewSet(viewsets.ModelViewSet):
    """Liste/detay herkese açık (AllowAny, açıkça); oluştur/güncelle/sil yalnızca Admin."""

    def get_permissions(self):
        return [AllowAny()] if self.action in READ_ACTIONS else [IsAdmin()]

    def perform_destroy(self, instance):
        self.delete_service(instance)

    def delete_service(self, instance):
        raise NotImplementedError


DOC_READ = "Herkese açık."
DOC_WRITE = "Yetki: Admin."


@extend_schema_view(
    list=extend_schema(summary="Araç listesi", description=DOC_READ),
    retrieve=extend_schema(summary="Araç detayı", description=DOC_READ),
    create=extend_schema(summary="Araç oluştur", description=DOC_WRITE),
    update=extend_schema(summary="Araç güncelle (tam)", description=DOC_WRITE),
    partial_update=extend_schema(summary="Araç güncelle (kısmi)", description=DOC_WRITE),
    destroy=extend_schema(summary="Araç sil", description=DOC_WRITE),
)
@extend_schema(tags=["Vehicles"])
class VehicleViewSet(PublicReadAdminWriteViewSet):
    serializer_class = VehicleSerializer
    filterset_class = VehicleFilter
    ordering_fields = ["daily_price", "year", "brand", "seats", "mileage", "created_at"]
    search_fields = ["brand", "model", "plate"]

    def get_permissions(self):
        if self.action in ("propose", "my_proposals"):
            return [IsAuthenticated()]
        return super().get_permissions()

    def get_queryset(self):
        qs = selectors.vehicle_list().select_related("owner", "owner__company_profile")
        user = getattr(self.request, "user", None)
        if user and user.is_authenticated and user.role == User.Role.ADMIN:
            return qs
        return qs.filter(approval_status=Vehicle.ApprovalStatus.APPROVED)

    def delete_service(self, instance):
        services.delete_vehicle(instance)

    @extend_schema(
        summary="Müsait araç ara",
        description=DOC_READ,
        parameters=[
            AvailabilityQuerySerializer,
            OpenApiParameter("pickup_branch", int, description="Alış şubesi id"),
            OpenApiParameter("category", int),
            OpenApiParameter("body_type", str),
            OpenApiParameter("transmission", str),
            OpenApiParameter("fuel", str),
            OpenApiParameter("min_seats", int, description="En az koltuk sayısı"),
            OpenApiParameter("min_price", float, description="Günlük fiyat alt sınırı"),
            OpenApiParameter("max_price", float, description="Günlük fiyat üst sınırı"),
            OpenApiParameter("ordering", str, description="daily_price, -daily_price, year, brand, created_at"),
        ],
    )
    @action(detail=False, methods=["get"], url_path="available", filterset_class=AvailableVehicleFilter)
    def available(self, request):
        query = AvailabilityQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        start, end = query.validated_data["start"], query.validated_data["end"]

        qs = self.filter_queryset(
            selectors.available_vehicles(start, end).filter(approval_status=Vehicle.ApprovalStatus.APPROVED)
        )
        page = self.paginate_queryset(qs)
        response = self.get_paginated_response(self.get_serializer(page, many=True).data)
        response.data["message"] = (
            None
            if response.data["count"]
            else "Seçtiğiniz tarih aralığı ve kriterlere uygun müsait araç bulunamadı. "
            "Tarihleri veya filtreleri değiştirmeyi deneyin."
        )
        return response

    @extend_schema(summary="Firma sahibi araç teklifi oluştur", responses=VehicleSerializer)
    @action(detail=False, methods=["post"], url_path="propose")
    def propose(self, request):
        user = request.user
        if user.role != User.Role.COMPANY_OWNER:
            raise PermissionDenied("Sadece Firma Sahibi rolündeki kullanıcılar araç teklif edebilir.")
        company = getattr(user, "company_profile", None)
        if not company or company.approval_status != CompanyProfile.ApprovalStatus.APPROVED:
            raise PermissionDenied("Araç teklif edebilmek için firma hesabınızın yönetici tarafından onaylanmış olması gerekir.")

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        vehicle = serializer.save(
            owner=user,
            approval_status=Vehicle.ApprovalStatus.PENDING,
            status=Vehicle.Status.AVAILABLE,
        )
        return Response(VehicleSerializer(vehicle).data, status=status.HTTP_201_CREATED)

    @extend_schema(summary="Firma sahibinin kendi araç teklifleri", responses=VehicleSerializer(many=True))
    @action(detail=False, methods=["get"], url_path="my-proposals")
    def my_proposals(self, request):
        qs = (
            Vehicle.objects.filter(owner=request.user)
            .select_related("category", "branch", "owner", "owner__company_profile")
            .order_by("-created_at")
        )
        return Response(VehicleSerializer(qs, many=True).data)

    @extend_schema(summary="Yönetici araç teklifi onayla/reddet", responses=VehicleSerializer)
    @action(detail=True, methods=["patch"], url_path="approve")
    def approve(self, request, pk=None):
        vehicle = self.get_object()
        decision = request.data.get("approval_status")
        if decision not in (Vehicle.ApprovalStatus.APPROVED, Vehicle.ApprovalStatus.REJECTED):
            return Response(
                {"detail": "Geçerli bir onay durumu gönderin (approved veya rejected)."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        vehicle.approval_status = decision
        vehicle.save(update_fields=["approval_status"])
        return Response(VehicleSerializer(vehicle).data)


@extend_schema_view(
    list=extend_schema(summary="Kategori listesi", description=DOC_READ),
    retrieve=extend_schema(summary="Kategori detayı", description=DOC_READ),
    create=extend_schema(summary="Kategori oluştur", description=DOC_WRITE),
    update=extend_schema(summary="Kategori güncelle (tam)", description=DOC_WRITE),
    partial_update=extend_schema(summary="Kategori güncelle (kısmi)", description=DOC_WRITE),
    destroy=extend_schema(summary="Kategori sil", description=DOC_WRITE),
)
@extend_schema(tags=["Categories"])
class CategoryViewSet(PublicReadAdminWriteViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    pagination_class = None

    def delete_service(self, instance):
        services.delete_category(instance)


@extend_schema_view(
    list=extend_schema(summary="Şube listesi", description=DOC_READ),
    retrieve=extend_schema(summary="Şube detayı", description=DOC_READ),
    create=extend_schema(summary="Şube oluştur", description=DOC_WRITE),
    update=extend_schema(summary="Şube güncelle (tam)", description=DOC_WRITE),
    partial_update=extend_schema(summary="Şube güncelle (kısmi)", description=DOC_WRITE),
    destroy=extend_schema(summary="Şube sil", description=DOC_WRITE),
)
@extend_schema(tags=["Branches"])
class BranchViewSet(PublicReadAdminWriteViewSet):
    queryset = Branch.objects.all()
    serializer_class = BranchSerializer
    filterset_fields = ["city"]
    pagination_class = None

    def delete_service(self, instance):
        services.delete_branch(instance)