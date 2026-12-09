from rest_framework import serializers

from apps.core.serializers import FileClearMixin

from .models import Project, ProjectImage, Technology


class TechnologySerializer(serializers.ModelSerializer):
    class Meta:
        model = Technology
        fields = ("id", "name", "slug", "icon")
        read_only_fields = ("slug",)


class ProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectImage
        fields = ("id", "project", "image", "caption_uz", "caption_en", "order")


class PublicProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectImage
        fields = ("id", "image", "caption_uz", "caption_en", "order")


_LIST_FIELDS = (
    "id",
    "slug",
    "order",
    "is_featured",
    "year",
    "title_uz",
    "title_en",
    "category_uz",
    "category_en",
    "summary_uz",
    "summary_en",
    "features_uz",
    "features_en",
    "cover_image",
    "live_url",
    "github_url",
    "technologies",
)


class PublicProjectListSerializer(serializers.ModelSerializer):
    technologies = TechnologySerializer(many=True, read_only=True)
    images = PublicProjectImageSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = (*_LIST_FIELDS, "images")


class PublicProjectDetailSerializer(serializers.ModelSerializer):
    technologies = TechnologySerializer(many=True, read_only=True)
    images = PublicProjectImageSerializer(many=True, read_only=True)
    previous = serializers.SerializerMethodField()
    next = serializers.SerializerMethodField()

    class Meta:
        model = Project
        exclude = ("is_published", "created_at")

    def _neighbour(self, obj, step: int):
        ids = list(Project.objects.published().values_list("id", "slug", "title_uz", "title_en"))
        index = next((i for i, row in enumerate(ids) if row[0] == obj.id), None)
        if index is None or not ids or len(ids) < 2:
            return None
        row = ids[(index + step) % len(ids)]
        return {"slug": row[1], "title_uz": row[2], "title_en": row[3]}

    def get_previous(self, obj):
        return self._neighbour(obj, -1)

    def get_next(self, obj):
        return self._neighbour(obj, 1)


class AdminProjectSerializer(FileClearMixin, serializers.ModelSerializer):
    file_fields = ("cover_image",)
    technologies = TechnologySerializer(many=True, read_only=True)
    technology_ids = serializers.PrimaryKeyRelatedField(
        source="technologies", queryset=Technology.objects.all(), many=True, required=False, write_only=True
    )
    images = ProjectImageSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = "__all__"
        read_only_fields = ("created_at", "updated_at")
