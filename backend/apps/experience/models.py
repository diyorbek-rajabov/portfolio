from django.core.exceptions import ValidationError
from django.db import models

from apps.core.models import OrderedModel


class Experience(OrderedModel):
    role_uz = models.CharField(max_length=140)
    role_en = models.CharField(max_length=140)
    company = models.CharField(max_length=140)
    company_url = models.URLField(blank=True)
    location_uz = models.CharField(max_length=120, blank=True)
    location_en = models.CharField(max_length=120, blank=True)
    employment_type_uz = models.CharField(max_length=60, blank=True)
    employment_type_en = models.CharField(max_length=60, blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    description_uz = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    tags = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ("order", "-start_date")

    def clean(self):
        if self.end_date and self.end_date < self.start_date:
            raise ValidationError({"end_date": "End date cannot be before start date."})

    def save(self, *args, **kwargs):
        if self.is_current:
            self.end_date = None
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.role_en} @ {self.company}"
