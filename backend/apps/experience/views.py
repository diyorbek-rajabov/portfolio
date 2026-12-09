from apps.core.mixins import AdminModelViewSet, PublicReadOnlyViewSet

from .models import Experience
from .serializers import ExperienceSerializer


class PublicExperienceViewSet(PublicReadOnlyViewSet):
    queryset = Experience.objects.all()
    serializer_class = ExperienceSerializer


class AdminExperienceViewSet(AdminModelViewSet):
    queryset = Experience.objects.all()
    serializer_class = ExperienceSerializer
    search_fields = ("role_en", "role_uz", "company")
    filterset_fields = ("is_current",)
    activity_entity = "experience"
