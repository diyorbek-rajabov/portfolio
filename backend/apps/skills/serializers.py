from rest_framework import serializers

from .models import Skill, SkillCategory


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ("id", "category", "name", "icon", "level", "is_visible", "order")


class SkillCategorySerializer(serializers.ModelSerializer):
    skills_count = serializers.IntegerField(source="skills.count", read_only=True)

    class Meta:
        model = SkillCategory
        fields = ("id", "slug", "name_uz", "name_en", "icon", "order", "skills_count")


class PublicSkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ("id", "name", "icon", "level")


class PublicSkillCategorySerializer(serializers.ModelSerializer):
    skills = serializers.SerializerMethodField()

    class Meta:
        model = SkillCategory
        fields = ("id", "slug", "name_uz", "name_en", "icon", "skills")

    def get_skills(self, obj):
        visible = [s for s in obj.skills.all() if s.is_visible]
        return PublicSkillSerializer(visible, many=True).data
