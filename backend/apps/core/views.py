from django.db import connection
from django.http import Http404, HttpResponse
from django.views.decorators.http import require_GET
from rest_framework import permissions, serializers
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.contact.models import ContactMessage
from apps.education.models import Education
from apps.experience.models import Experience
from apps.projects.models import Project
from apps.services.models import Service
from apps.skills.models import Skill

from .models import ActivityLog, StoredFile


@api_view(["GET"])
@authentication_classes([])
@permission_classes([permissions.AllowAny])
def health(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        db = "ok"
    except Exception:  # pragma: no cover - reported, not raised
        db = "error"
    return Response({"status": "ok" if db == "ok" else "degraded", "database": db})


class ActivityLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityLog
        fields = ("id", "action", "entity", "label", "actor", "created_at")


class DashboardView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        recent_messages = ContactMessage.objects.order_by("-created_at")[:5]
        return Response(
            {
                "stats": {
                    "projects": Project.objects.count(),
                    "published_projects": Project.objects.filter(is_published=True).count(),
                    "messages": ContactMessage.objects.count(),
                    "unread_messages": ContactMessage.objects.filter(is_read=False).count(),
                    "skills": Skill.objects.count(),
                    "experience": Experience.objects.count(),
                    "education": Education.objects.count(),
                    "services": Service.objects.count(),
                },
                "recent_activity": ActivityLogSerializer(ActivityLog.objects.all()[:12], many=True).data,
                "recent_messages": [
                    {
                        "id": m.id,
                        "name": m.name,
                        "subject": m.subject,
                        "is_read": m.is_read,
                        "created_at": m.created_at,
                    }
                    for m in recent_messages
                ],
            }
        )


@require_GET
def media_file(request, path: str):
    """Serve a media file kept by DatabaseMediaStorage. Names are unique, so caches may keep it forever."""
    stored = StoredFile.objects.filter(name=path).only("content", "content_type", "size").first()
    if stored is None:
        raise Http404("Media file not found")
    response = HttpResponse(bytes(stored.content), content_type=stored.content_type)
    response["Content-Length"] = str(stored.size)
    response["Cache-Control"] = "public, max-age=31536000, immutable"
    response["Content-Disposition"] = "inline"
    response["X-Content-Type-Options"] = "nosniff"
    return response
