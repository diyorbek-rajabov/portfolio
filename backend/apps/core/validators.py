from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator
from django.utils.deconstruct import deconstructible

IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif", "gif"]


@deconstructible
class MaxFileSizeValidator:
    def __init__(self, max_mb: int) -> None:
        self.max_mb = max_mb

    def __call__(self, file) -> None:
        if file and file.size > self.max_mb * 1024 * 1024:
            raise ValidationError(f"File is too large (max {self.max_mb} MB).")

    def __eq__(self, other: object) -> bool:
        return isinstance(other, MaxFileSizeValidator) and other.max_mb == self.max_mb


image_validators = [FileExtensionValidator(IMAGE_EXTENSIONS), MaxFileSizeValidator(5)]
document_validators = [FileExtensionValidator(["pdf"]), MaxFileSizeValidator(10)]
