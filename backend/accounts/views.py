
from rest_framework import generics
from rest_framework.permissions import AllowAny
from rest_framework.exceptions import ValidationError

from .models import User
from .serializers import (
    UserSerializer,
    UserManagementSerializer
)
from .permissions import IsAdminRole


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]
    authentication_classes = []


class UserListView(generics.ListAPIView):

    queryset = User.objects.all()
    serializer_class = UserManagementSerializer
    permission_classes = [IsAdminRole]


class UserDetailView(generics.RetrieveUpdateDestroyAPIView):

    queryset = User.objects.all()
    serializer_class = UserManagementSerializer
    permission_classes = [IsAdminRole]

    def perform_destroy(self, instance):

        if instance.role == 'ADMIN' and instance.is_active:

            active_admins = User.objects.filter(role='ADMIN', is_active=True).count()

            if active_admins <= 1:
                raise ValidationError("You cannot delete the last active Admin.")

        instance.delete()

    def perform_update(self, serializer):

        user = self.get_object()
        new_data = serializer.validated_data

        if user.role == 'ADMIN' and user.is_active:

            removing_admin = (
                new_data.get('role', user.role) != 'ADMIN'
                or new_data.get('is_active', user.is_active) is False
            )

            if removing_admin:

                active_admins = User.objects.filter(role='ADMIN', is_active=True).count()

                if active_admins <= 1:
                    raise ValidationError("You cannot deactivate or change the last active Admin.")

        serializer.save()
