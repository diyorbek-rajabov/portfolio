from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from apps.core.mixins import AdminModelViewSet, PublicReadOnlyViewSet

from .models import Project, ProjectImage, Technology
from .serializers import (
    AdminProjectSerializer,
    ProjectImageSerializer,
    PublicProjectDetailSerializer,
    PublicProjectListSerializer,
    TechnologySerializer,
)


class PublicProjectViewSet(PublicReadOnlyViewSet):
    lookup_field = "slug"
    filterset_fields = ("is_featured",)
    search_fields: tuple = ()
    ordering_fields: tuple = ()

    def get_queryset(self):
        return Project.objects.published().prefetch_related("technologies", "images")

    def get_serializer_class(self):
        return PublicProjectDetailSerializer if self.action == "retrieve" else PublicProjectListSerializer


class AdminProjectViewSet(AdminModelViewSet):
    queryset = Project.objects.all().prefetch_related("technologies", "images")
    serializer_class = AdminProjectSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    filterset_fields = ("is_published", "is_featured")
    search_fields = ("title_uz", "title_en", "slug", "category_en", "category_uz")
    ordering_fields = ("order", "created_at", "title_en")
    activity_entity = "project"


class AdminProjectImageViewSet(AdminModelViewSet):
    queryset = ProjectImage.objects.select_related("project")
    serializer_class = ProjectImageSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    filterset_fields = ("project",)
    activity_entity = "project image"


class AdminTechnologyViewSet(AdminModelViewSet):
    queryset = Technology.objects.all()
    serializer_class = TechnologySerializer
    search_fields = ("name",)
    activity_entity = "technology"
