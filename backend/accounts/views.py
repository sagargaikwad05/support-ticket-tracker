
from django.db.models import Q

from rest_framework import generics
from rest_framework.permissions import AllowAny
from rest_framework.exceptions import ValidationError
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
)

from .models import User
from .serializers import (
    UserSerializer,
    UserManagementSerializer,
    AdminCreateUserSerializer,
)
from .permissions import IsAdminRole


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]
    authentication_classes = []


# Admin creates a new user
class AdminCreateUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = AdminCreateUserSerializer
    permission_classes = [IsAdminRole]


# Admin views all users with search and filters
class UserListView(generics.ListAPIView):
    serializer_class = UserManagementSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        queryset = User.objects.all().order_by("-date_joined")

        search = self.request.query_params.get("search")
        role = self.request.query_params.get("role")
        is_active = self.request.query_params.get("is_active")

        if search:
            queryset = queryset.filter(
                Q(username__icontains=search)
                | Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(email__icontains=search)
                | Q(phone_number__icontains=search)
            )

        if role and role.upper() in ["USER", "AGENT", "ADMIN"]:
            queryset = queryset.filter(role=role.upper())

        if is_active is not None:
            if is_active.lower() == "true":
                queryset = queryset.filter(is_active=True)
            elif is_active.lower() == "false":
                queryset = queryset.filter(is_active=False)

        return queryset


class UserDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = User.objects.all()
    serializer_class = UserManagementSerializer
    permission_classes = [IsAdminRole]

    def perform_destroy(self, instance):
        if instance.role == "ADMIN" and instance.is_active:
            active_admins = User.objects.filter(
                role="ADMIN",
                is_active=True
            ).count()

            if active_admins <= 1:
                raise ValidationError(
                    "You cannot delete the last active Admin."
                )

        instance.delete()

    def perform_update(self, serializer):
        user = self.get_object()
        new_data = serializer.validated_data

        if user.role == "ADMIN" and user.is_active:
            removing_admin = (
                new_data.get("role", user.role) != "ADMIN"
                or new_data.get("is_active", user.is_active) is False
            )

            if removing_admin:
                active_admins = User.objects.filter(
                    role="ADMIN",
                    is_active=True
                ).count()

                if active_admins <= 1:
                    raise ValidationError(
                        "You cannot deactivate or change the last active Admin."
                    )

        serializer.save()


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["username"] = user.username
        token["role"] = user.role
        return token

    def validate(self, attrs):
        data = super().validate(attrs)

        data["user"] = {
            "id": self.user.id,
            "username": self.user.username,
            "email": self.user.email,
            "role": self.user.role,
            "first_name": self.user.first_name,
        }

        return data


class CustomLoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
