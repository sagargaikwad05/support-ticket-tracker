
from rest_framework import serializers
from .models import Ticket


class TicketSerializer(serializers.ModelSerializer):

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
            "created_at",
            "updated_at"
        ]

        read_only_fields = [
            "id",
            "status",
            "created_by",
            "assigned_to",
            "created_at",
            "updated_at"
        ]
