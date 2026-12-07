
from rest_framework import serializers
from .models import User


# 1. Registration Serializer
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
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already exists")
        return value

    def validate_password(self, value):
        if not any(char.isupper() for char in value):
            raise serializers.ValidationError("Password needs uppercase letter")
        if not any(char.islower() for char in value):
            raise serializers.ValidationError("Password needs lowercase letter")
        if not any(char.isdigit() for char in value):
            raise serializers.ValidationError("Password needs a number")
        return value

    def validate_phone_number(self, value):
        if value and (not value.isdigit() or len(value) != 10):
            raise serializers.ValidationError("Phone number must contain exactly 10 digits" )
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)



class UserManagementSerializer(serializers.Serializer):

    id = serializers.IntegerField(read_only=True)
    username = serializers.CharField(required=False)
    email = serializers.EmailField(required=False)
    first_name = serializers.CharField(required=False)
    last_name = serializers.CharField(required=False)
    phone_number = serializers.CharField(
        required=False, allow_blank=True
    )
    role = serializers.ChoiceField(
        choices=User.Role.choices, required=False
    )
    is_active = serializers.BooleanField(required=False)

    def update(self, instance, validated_data):
        for field, value in validated_data.items():
            setattr(instance, field, value)

        instance.save()
        return instance
          
