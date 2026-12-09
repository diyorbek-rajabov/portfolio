from rest_framework import permissions, viewsets

from .models import ActivityLog


class AdminModelViewSet(viewsets.ModelViewSet):
    """Staff-only CRUD viewset that writes to the activity log."""

    permission_classes = [permissions.IsAdminUser]
    activity_entity = "item"

    def _actor(self) -> str:
        user = getattr(self.request, "user", None)
        return getattr(user, "username", "") or ""

    def perform_create(self, serializer):
        instance = serializer.save()
        ActivityLog.record(ActivityLog.Action.CREATED, self.activity_entity, str(instance), self._actor())

    def perform_update(self, serializer):
        instance = serializer.save()
        ActivityLog.record(ActivityLog.Action.UPDATED, self.activity_entity, str(instance), self._actor())

    def perform_destroy(self, instance):
        label = str(instance)
        instance.delete()
        ActivityLog.record(ActivityLog.Action.DELETED, self.activity_entity, label, self._actor())


class PublicReadOnlyViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.AllowAny]
    authentication_classes: list = []
