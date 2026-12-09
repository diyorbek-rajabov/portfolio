from apps.core.mixins import AdminModelViewSet, PublicReadOnlyViewSet

from .models import Education
from .serializers import EducationSerializer


class PublicEducationViewSet(PublicReadOnlyViewSet):
    queryset = Education.objects.all()
    serializer_class = EducationSerializer


class AdminEducationViewSet(AdminModelViewSet):
    queryset = Education.objects.all()
    serializer_class = EducationSerializer
    search_fields = ("institution", "degree_en", "degree_uz")
    activity_entity = "education"
