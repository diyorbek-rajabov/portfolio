"""Media storage on Cloudinary (free tier, no card needed) for hosts with a throw-away disk.

Enabled by setting ``CLOUDINARY_URL`` (``cloudinary://<key>:<secret>@<cloud_name>``).
Stored names stay the usual Django paths (``projects/covers/nexora.jpg``); the
Cloudinary public id is that path under a folder, without the extension for images.
"""

from __future__ import annotations

import posixpath
import secrets

import cloudinary
import cloudinary.api
import cloudinary.exceptions
import cloudinary.uploader
import cloudinary.utils
from django.conf import settings
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible

IMAGE_EXTENSIONS = {"jpg", "jpeg", "png", "webp", "gif", "avif", "svg"}


@deconstructible
class CloudinaryMediaStorage(Storage):
    def __init__(self, folder: str | None = None):
        self.folder = (folder or getattr(settings, "CLOUDINARY_FOLDER", "portfolio")).strip("/")

    # -- helpers -----------------------------------------------------------
    @staticmethod
    def _extension(name: str) -> str:
        return posixpath.splitext(name)[1].lstrip(".").lower()

    def _resource_type(self, name: str) -> str:
        return "image" if self._extension(name) in IMAGE_EXTENSIONS else "raw"

    def _public_id(self, name: str) -> str:
        name = name.replace("\\", "/").lstrip("/")
        if self._resource_type(name) == "image":
            name = posixpath.splitext(name)[0]
        return f"{self.folder}/{name}" if self.folder else name

    # -- Storage API ---------------------------------------------------------
    def _save(self, name: str, content) -> str:
        content.seek(0)
        cloudinary.uploader.upload(
            content,
            public_id=self._public_id(name),
            resource_type=self._resource_type(name),
            overwrite=False,
            unique_filename=False,
            use_filename=False,
        )
        return name

    def _open(self, name: str, mode: str = "rb"):
        raise NotImplementedError("Cloudinary media is served by URL; it is not read back through Django.")

    def get_available_name(self, name: str, max_length: int | None = None) -> str:
        # Random suffix instead of an API round-trip per upload to check for clashes.
        root, ext = posixpath.splitext(name.replace("\\", "/"))
        candidate = f"{root}_{secrets.token_hex(4)}{ext}"
        if max_length and len(candidate) > max_length:
            candidate = f"{root[: max_length - len(ext) - 9]}_{secrets.token_hex(4)}{ext}"
        return candidate

    def exists(self, name: str) -> bool:
        try:
            cloudinary.api.resource(self._public_id(name), resource_type=self._resource_type(name))
        except cloudinary.exceptions.NotFound:
            return False
        return True

    def delete(self, name: str) -> None:
        if name:
            cloudinary.uploader.destroy(
                self._public_id(name), resource_type=self._resource_type(name), invalidate=True
            )

    def url(self, name: str) -> str:
        resource_type = self._resource_type(name)
        options = {"resource_type": resource_type, "secure": True}
        if resource_type == "image":
            options["format"] = self._extension(name)
        return cloudinary.utils.cloudinary_url(self._public_id(name), **options)[0]

    def size(self, name: str) -> int:
        info = cloudinary.api.resource(self._public_id(name), resource_type=self._resource_type(name))
        return int(info.get("bytes", 0))
