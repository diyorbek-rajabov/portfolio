from rest_framework import serializers

from apps.core.serializers import FileClearMixin

from .models import Profile, SiteSettings


class ProfileSerializer(FileClearMixin, serializers.ModelSerializer):
    file_fields = ("avatar", "cv_file")

    class Meta:
        model = Profile
        exclude = ("id", "created_at")
        read_only_fields = ("updated_at",)


class PublicProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        exclude = ("id", "created_at")


class SiteSettingsSerializer(FileClearMixin, serializers.ModelSerializer):
    file_fields = ("og_image",)

    class Meta:
        model = SiteSettings
        exclude = ("id", "created_at")
        read_only_fields = ("updated_at",)


class PublicSiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        exclude = ("id", "created_at", "updated_at", "notify_on_message")
