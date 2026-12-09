from rest_framework import serializers

from .models import ContactMessage


class ContactCreateSerializer(serializers.ModelSerializer):
    # Honeypot: real users never see or fill this field.
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = ContactMessage
        fields = ("name", "email", "subject", "message", "language", "website")
        extra_kwargs = {
            "name": {"min_length": 2},
            "subject": {"min_length": 3},
            "message": {"min_length": 10},
        }

    def validate_website(self, value):
        if value:
            raise serializers.ValidationError("Invalid submission.")
        return value

    def validate_language(self, value):
        return value if value in ("uz", "en") else ""

    def create(self, validated_data):
        validated_data.pop("website", None)
        return super().create(validated_data)


class AdminContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ("id", "name", "email", "subject", "message", "is_read", "language", "ip_address", "created_at")
        read_only_fields = ("id", "name", "email", "subject", "message", "language", "ip_address", "created_at")
