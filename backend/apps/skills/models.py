from django.db import models

from apps.core.models import OrderedModel


class SkillCategory(OrderedModel):
    slug = models.SlugField(max_length=60, unique=True)
    name_uz = models.CharField(max_length=80)
    name_en = models.CharField(max_length=80)
    icon = models.CharField(max_length=40, blank=True, help_text="Lucide icon name, e.g. 'layout', 'server'.")

    class Meta(OrderedModel.Meta):
        verbose_name_plural = "skill categories"

    def __str__(self) -> str:
        return self.name_en


class Skill(OrderedModel):
    class Level(models.TextChoices):
        CORE = "core", "Core / daily use"
        PROFICIENT = "proficient", "Proficient"
        FAMILIAR = "familiar", "Familiar"

    category = models.ForeignKey(SkillCategory, on_delete=models.CASCADE, related_name="skills")
    name = models.CharField(max_length=60)
    icon = models.CharField(max_length=60, blank=True, help_text="Simple Icons slug, e.g. 'react'.")
    level = models.CharField(max_length=12, choices=Level.choices, default=Level.PROFICIENT)
    is_visible = models.BooleanField(default=True)

    class Meta(OrderedModel.Meta):
        constraints = [models.UniqueConstraint(fields=["category", "name"], name="unique_skill_per_category")]

    def __str__(self) -> str:
        return self.name
