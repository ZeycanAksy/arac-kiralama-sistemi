from rest_framework import serializers

from .models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "subject", "message", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_message(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError("Mesaj en az 10 karakter olmalıdır.")
        return value.strip()


class DashboardSerializer(serializers.Serializer):
    total_vehicles = serializers.IntegerField()
    vehicles_by_status = serializers.DictField(child=serializers.IntegerField())
    active_reservations = serializers.IntegerField()
    pending_reservations = serializers.IntegerField()
    monthly_revenue = serializers.DecimalField(max_digits=12, decimal_places=2)
    revenue_last_6_months = serializers.ListField(child=serializers.DictField())
    top_rented_vehicles = serializers.ListField(child=serializers.DictField())
    total_customers = serializers.IntegerField()
