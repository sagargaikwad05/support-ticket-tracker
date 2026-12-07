
from rest_framework.permissions import BasePermission


class IsAdminOrAssignedAgent(BasePermission):

    def has_object_permission(self, request, view, obj):

        if not request.user.is_authenticated:
            return False

        if request.user.role == "ADMIN":
            return True

        return (
            request.user.role == "AGENT"
            and obj.assigned_to_id == request.user.id
        )
