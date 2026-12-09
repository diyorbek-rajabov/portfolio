from django.db import models

from apps.core.models import OrderedModel


class Service(OrderedModel):
    title_uz = models.CharField(max_length=120)
    title_en = models.CharField(max_length=120)
    description_uz = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    deliverables_uz = models.TextField(blank=True, help_text="One item per line.")
    deliverables_en = models.TextField(blank=True, help_text="One item per line.")
    icon = models.CharField(max_length=40, blank=True, help_text="Lucide icon name, e.g. 'code', 'server', 'gauge'.")
    is_active = models.BooleanField(default=True, db_index=True)

    def __str__(self) -> str:
        return self.title_en
