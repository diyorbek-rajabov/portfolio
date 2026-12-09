from apps.core.mixins import AdminModelViewSet, PublicReadOnlyViewSet

from .models import Service
from .serializers import ServiceSerializer


class PublicServiceViewSet(PublicReadOnlyViewSet):
    queryset = Service.objects.filter(is_active=True)
    serializer_class = ServiceSerializer


class AdminServiceViewSet(AdminModelViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    search_fields = ("title_en", "title_uz")
    filterset_fields = ("is_active",)
    activity_entity = "service"
