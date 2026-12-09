from rest_framework import serializers

from .models import Education


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        exclude = ("created_at", "updated_at")

    def validate(self, attrs):
        start = attrs.get("start_year", getattr(self.instance, "start_year", None))
        end = attrs.get("end_year", getattr(self.instance, "end_year", None))
        if start and end and end < start:
            raise serializers.ValidationError({"end_year": "End year cannot be before start year."})
        return attrs
