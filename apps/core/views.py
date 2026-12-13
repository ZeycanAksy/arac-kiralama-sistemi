from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework import generics, mixins, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdmin

from . import selectors
from .models import ContactMessage
from .serializers import ContactMessageSerializer, DashboardSerializer


class ContactThrottle(AnonRateThrottle):
    scope = "contact"  # 5/saat/IP: spam'e karşı


@extend_schema(tags=["Contact"], summary="İletişim mesajı gönder",
               description="Herkese açık. Saatte 5 mesaj sınırı vardır (aşılırsa 429).")
class ContactView(generics.CreateAPIView):
    serializer_class = ContactMessageSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ContactThrottle]


@extend_schema(tags=["Admin"], summary="Yönetim paneli özeti",
               responses=DashboardSerializer,
               description="Yetki: Admin. Araç sayıları, aktif rezervasyon, aylık gelir (başarılı ödemeler), "
                           "son 6 ay gelir serisi, en çok kiralanan 5 araç.")
class DashboardView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response(selectors.dashboard_stats())


@extend_schema_view(
    list=extend_schema(summary="İletişim mesajları", description="Yetki: Admin. Arama: ?search=ad/e-posta/konu/mesaj. "
                                                                 "En yeni mesaj önce gelir."),
    retrieve=extend_schema(summary="İletişim mesajı detayı", description="Yetki: Admin."),
    destroy=extend_schema(summary="İletişim mesajını sil", description="Yetki: Admin."),
)
@extend_schema(tags=["Admin"])
class AdminContactMessageViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.DestroyModelMixin,
                                 viewsets.GenericViewSet):
    queryset = ContactMessage.objects.order_by("-created_at", "-id")  # -id: aynı anda gelenlerde kararlı sıra
    serializer_class = ContactMessageSerializer
    permission_classes = [IsAdmin]
    search_fields = ["name", "email", "subject", "message"]
    ordering_fields = ["created_at"]
