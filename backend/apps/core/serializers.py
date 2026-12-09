from django.http import QueryDict


def mutable_copy(data):
    """Shallow, mutable copy of request data that never deep-copies uploaded files."""
    if hasattr(data, "lists"):
        copy = QueryDict(mutable=True)
        for key, values in data.lists():
            copy.setlist(key, list(values))
        return copy
    return dict(data)


class FileClearMixin:
    """Allow clearing a file field by sending an empty string ("") for it."""

    file_fields: tuple[str, ...] = ()

    def to_internal_value(self, data):
        clear = []
        data = mutable_copy(data)
        for field in self.file_fields:
            if field in data and data.get(field) in ("", "null"):
                clear.append(field)
                data.pop(field)
        value = super().to_internal_value(data)
        for field in clear:
            value[field] = ""  # FileField stores an empty name, never NULL
        return value
