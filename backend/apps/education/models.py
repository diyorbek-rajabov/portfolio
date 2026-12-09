from django.db import models

from apps.core.models import OrderedModel


class Education(OrderedModel):
    institution = models.CharField(max_length=160)
    institution_url = models.URLField(blank=True)
    degree_uz = models.CharField(max_length=140)
    degree_en = models.CharField(max_length=140)
    field_uz = models.CharField(max_length=140, blank=True)
    field_en = models.CharField(max_length=140, blank=True)
    start_year = models.PositiveSmallIntegerField()
    end_year = models.PositiveSmallIntegerField(null=True, blank=True)
    description_uz = models.TextField(blank=True)
    description_en = models.TextField(blank=True)

    class Meta:
        ordering = ("order", "-start_year")
        verbose_name_plural = "education"

    def __str__(self) -> str:
        return f"{self.degree_en} — {self.institution}"
