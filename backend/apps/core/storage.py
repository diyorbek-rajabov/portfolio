"""Media storage in the database, for hosts with a throw-away disk (Render's free plan).

Enabled with ``DJANGO_MEDIA_STORAGE=database``. Files are served by
``apps.core.views.media_file`` under ``MEDIA_URL`` with long-lived cache headers;
names never repeat (Django adds a suffix on clashes), so cached copies never go stale.
"""

from __future__ import annotations

import mimetypes
from urllib.parse import urljoin

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible
from django.utils.encoding import filepath_to_uri


def _normalise(name: str) -> str:
    return name.replace("\\", "/").lstrip("/")


@deconstructible
class DatabaseMediaStorage(Storage):
    def _save(self, name: str, content) -> str:
        from apps.core.models import StoredFile

        name = _normalise(name)
        content.seek(0)
        data = content.read()
        content_type = getattr(content, "content_type", None) or mimetypes.guess_type(name)[0]
        StoredFile.objects.create(
            name=name,
            content=data,
            content_type=content_type or "application/octet-stream",
            size=len(data),
        )
        return name

    def _open(self, name: str, mode: str = "rb"):
        from apps.core.models import StoredFile

        stored = StoredFile.objects.get(name=_normalise(name))
        return ContentFile(bytes(stored.content), name=stored.name)

    def exists(self, name: str) -> bool:
        from apps.core.models import StoredFile

        return StoredFile.objects.filter(name=_normalise(name)).exists()

    def delete(self, name: str) -> None:
        from apps.core.models import StoredFile

        if name:
            StoredFile.objects.filter(name=_normalise(name)).delete()

    def size(self, name: str) -> int:
        from apps.core.models import StoredFile

        return StoredFile.objects.values_list("size", flat=True).get(name=_normalise(name))

    def url(self, name: str) -> str:
        return urljoin(settings.MEDIA_URL, filepath_to_uri(_normalise(name)))
