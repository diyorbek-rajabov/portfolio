from django.db import models


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class OrderedModel(TimeStampedModel):
    order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        abstract = True
        ordering = ("order", "id")


class ActivityLog(models.Model):
    """Lightweight audit trail shown on the admin dashboard."""

    class Action(models.TextChoices):
        CREATED = "created", "Created"
        UPDATED = "updated", "Updated"
        DELETED = "deleted", "Deleted"
        RECEIVED = "received", "Received"

    action = models.CharField(max_length=16, choices=Action.choices)
    entity = models.CharField(max_length=64)
    label = models.CharField(max_length=255)
    actor = models.CharField(max_length=150, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self) -> str:
        return f"{self.entity} {self.action}: {self.label}"

    @classmethod
    def record(cls, action: str, entity: str, label: str, actor: str = "") -> None:
        cls.objects.create(action=action, entity=entity, label=str(label)[:255], actor=actor)


class StoredFile(models.Model):
    """An uploaded media file kept in the database.

    Used on hosts whose disk is wiped on every restart (Render's free plan): a
    portfolio has a few megabytes of images, which fit comfortably in Postgres.
    """

    name = models.CharField(max_length=255, unique=True)
    content = models.BinaryField()
    content_type = models.CharField(max_length=100)
    size = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("name",)

    def __str__(self) -> str:
        return self.name
