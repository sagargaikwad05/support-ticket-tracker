
from rest_framework import serializers
from .models import Ticket, TicketStatusHistory


class TicketSerializer(serializers.ModelSerializer):
    assigned_to_name = serializers.CharField(
        source="assigned_to.username",
        read_only=True
    )

    def validate_category(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Category cannot be empty."
            )

        return value.title()

    def validate_priority(self, value):
        value = value.strip().upper()

        allowed = ["LOW", "MEDIUM", "HIGH"]

        if value not in allowed:
            raise serializers.ValidationError(
                "Invalid priority. Choose Low, Medium or High."
            )

        return value

    class Meta:
        model = Ticket
        fields = [
            "id",
            "subject",
            "description",
            "category",
            "priority",
            "status",
            "created_by",
            "assigned_to",
            "assigned_to_name",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "created_by",
            "assigned_to",
            "assigned_to_name",
            "created_at",
            "updated_at",
        ]


class TicketStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = TicketStatusHistory
        fields = "__all__"
