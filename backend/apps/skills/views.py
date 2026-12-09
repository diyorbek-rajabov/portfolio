from apps.core.mixins import AdminModelViewSet, PublicReadOnlyViewSet

from .models import Skill, SkillCategory
from .serializers import PublicSkillCategorySerializer, SkillCategorySerializer, SkillSerializer


class PublicSkillCategoryViewSet(PublicReadOnlyViewSet):
    serializer_class = PublicSkillCategorySerializer
    queryset = SkillCategory.objects.prefetch_related("skills")


class AdminSkillCategoryViewSet(AdminModelViewSet):
    queryset = SkillCategory.objects.all()
    serializer_class = SkillCategorySerializer
    search_fields = ("name_en", "name_uz")
    activity_entity = "skill category"


class AdminSkillViewSet(AdminModelViewSet):
    queryset = Skill.objects.select_related("category")
    serializer_class = SkillSerializer
    filterset_fields = ("category", "level", "is_visible")
    search_fields = ("name",)
    ordering_fields = ("order", "name")
    activity_entity = "skill"
