from django.db import models
from django.utils.text import slugify

from apps.core.models import OrderedModel, TimeStampedModel
from apps.core.validators import image_validators


class Technology(TimeStampedModel):
    name = models.CharField(max_length=60, unique=True)
    slug = models.SlugField(max_length=60, unique=True, blank=True)
    icon = models.CharField(
        max_length=60,
        blank=True,
        help_text="Simple Icons slug (https://simpleicons.org), e.g. 'react', 'django', 'postgresql'.",
    )

    class Meta:
        ordering = ("name",)
        verbose_name_plural = "technologies"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)[:60] or "tech"
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class ProjectQuerySet(models.QuerySet):
    def published(self):
        return self.filter(is_published=True)


class Project(OrderedModel):
    slug = models.SlugField(max_length=120, unique=True)
    is_published = models.BooleanField(default=False, db_index=True)
    is_featured = models.BooleanField(default=False, db_index=True)
    year = models.PositiveSmallIntegerField(null=True, blank=True)

    title_uz = models.CharField(max_length=160)
    title_en = models.CharField(max_length=160)
    category_uz = models.CharField(max_length=100, blank=True)
    category_en = models.CharField(max_length=100, blank=True)
    summary_uz = models.TextField(blank=True)
    summary_en = models.TextField(blank=True)
    overview_uz = models.TextField(blank=True)
    overview_en = models.TextField(blank=True)
    problem_uz = models.TextField(blank=True)
    problem_en = models.TextField(blank=True)
    solution_uz = models.TextField(blank=True)
    solution_en = models.TextField(blank=True)
    features_uz = models.TextField(blank=True, help_text="One feature per line.")
    features_en = models.TextField(blank=True, help_text="One feature per line.")
    architecture_uz = models.TextField(blank=True)
    architecture_en = models.TextField(blank=True)
    challenges_uz = models.TextField(blank=True)
    challenges_en = models.TextField(blank=True)
    results_uz = models.TextField(blank=True)
    results_en = models.TextField(blank=True)
    role_uz = models.CharField(max_length=120, blank=True)
    role_en = models.CharField(max_length=120, blank=True)

    cover_image = models.ImageField(upload_to="projects/covers/", blank=True, validators=image_validators)
    live_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    technologies = models.ManyToManyField(Technology, blank=True, related_name="projects")

    objects = ProjectQuerySet.as_manager()

    class Meta(OrderedModel.Meta):
        indexes = [models.Index(fields=["is_published", "order"])]

    def __str__(self) -> str:
        return self.title_en or self.title_uz


class ProjectImage(OrderedModel):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="projects/gallery/", validators=image_validators)
    caption_uz = models.CharField(max_length=200, blank=True)
    caption_en = models.CharField(max_length=200, blank=True)

    def __str__(self) -> str:
        return f"{self.project} — image {self.pk}"
