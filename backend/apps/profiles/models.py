from django.db import models

from apps.core.models import TimeStampedModel
from apps.core.validators import document_validators, image_validators


class SingletonModel(TimeStampedModel):
    """A model with exactly one row (pk=1)."""

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):  # Singletons are never deleted.
        return (0, {})

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Profile(SingletonModel):
    name = models.CharField(max_length=120, default="Your Name")
    initials = models.CharField(max_length=4, default="YN")

    title_uz = models.CharField(max_length=120, default="Full-Stack dasturchi")
    title_en = models.CharField(max_length=120, default="Full-Stack Developer")
    intro_uz = models.TextField(blank=True)
    intro_en = models.TextField(blank=True)

    # About section
    story_uz = models.TextField(blank=True)
    story_en = models.TextField(blank=True)
    philosophy_uz = models.TextField(blank=True)
    philosophy_en = models.TextField(blank=True)
    approach_uz = models.TextField(blank=True)
    approach_en = models.TextField(blank=True)
    goals_uz = models.TextField(blank=True)
    goals_en = models.TextField(blank=True)
    interests_uz = models.TextField(blank=True, help_text="One interest per line.")
    interests_en = models.TextField(blank=True, help_text="One interest per line.")

    location_uz = models.CharField(max_length=120, blank=True)
    location_en = models.CharField(max_length=120, blank=True)
    timezone = models.CharField(max_length=64, blank=True, default="UTC+5")
    years_experience = models.PositiveSmallIntegerField(null=True, blank=True)

    email = models.EmailField(blank=True)
    github_url = models.URLField(blank=True)
    instagram_url = models.URLField(blank=True)
    telegram_url = models.URLField(blank=True)
    twitter_url = models.URLField(blank=True)

    avatar = models.ImageField(upload_to="profile/", blank=True, validators=image_validators)
    cv_file = models.FileField(upload_to="cv/", blank=True, validators=document_validators)

    is_available = models.BooleanField(default=True)
    availability_uz = models.CharField(max_length=160, blank=True, default="Yangi loyihalar uchun ochiqman")
    availability_en = models.CharField(max_length=160, blank=True, default="Open to new projects")

    def __str__(self) -> str:
        return self.name


class SiteSettings(SingletonModel):
    class Language(models.TextChoices):
        UZ = "uz", "O'zbekcha"
        EN = "en", "English"

    seo_title_uz = models.CharField(max_length=120, blank=True)
    seo_title_en = models.CharField(max_length=120, blank=True)
    seo_description_uz = models.CharField(max_length=300, blank=True)
    seo_description_en = models.CharField(max_length=300, blank=True)
    og_image = models.ImageField(upload_to="seo/", blank=True, validators=image_validators)
    default_language = models.CharField(max_length=2, choices=Language.choices, default=Language.UZ)
    site_url = models.URLField(blank=True)
    show_education = models.BooleanField(default=True)
    notify_on_message = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "site settings"

    def __str__(self) -> str:
        return "Site settings"
