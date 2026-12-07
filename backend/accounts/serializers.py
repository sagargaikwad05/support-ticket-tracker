
from rest_framework import serializers
from .models import User


class UserSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    username = serializers.CharField(min_length=4)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    phone_number = serializers.CharField(
        required=False,
        allow_blank=True
    )

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Email already exists")
        return value

    def validate_password(self, value):
        if not any(c.isupper() for c in value):
            raise serializers.ValidationError(
                "Password needs an uppercase letter"
            )
        if not any(c.islower() for c in value):
            raise serializers.ValidationError(
                "Password needs a lowercase letter"
            )
        if not any(c.isdigit() for c in value):
            raise serializers.ValidationError(
                "Password needs a number"
            )
        return value

    def validate_phone_number(self, value):
        if value and (not value.isdigit() or len(value) != 10):
            raise serializers.ValidationError(
                "Phone number must contain exactly 10 digits"
            )
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


# Admin creates USER, AGENT or ADMIN
class AdminCreateUserSerializer(UserSerializer):
    role = serializers.ChoiceField(
        choices=User.Role.choices,
        required=True
    )

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


# Admin views and updates users
class UserManagementSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "role",
            "is_active",
            "date_joined",
            "last_login",
        ]
        read_only_fields = [
            "id",
            "date_joined",
            "last_login",
        ]
