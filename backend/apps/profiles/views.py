from rest_framework import permissions
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.models import ActivityLog

from .models import Profile, SiteSettings
from .serializers import (
    ProfileSerializer,
    PublicProfileSerializer,
    PublicSiteSettingsSerializer,
    SiteSettingsSerializer,
)


class PublicSiteView(APIView):
    """Profile + public site configuration in a single request."""

    permission_classes = [permissions.AllowAny]
    authentication_classes: list = []

    def get(self, request):
        return Response(
            {
                "profile": PublicProfileSerializer(Profile.load(), context={"request": request}).data,
                "settings": PublicSiteSettingsSerializer(SiteSettings.load(), context={"request": request}).data,
            }
        )


class _SingletonAdminView(APIView):
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    model = None
    serializer_class = None
    entity = ""

    def get(self, request):
        return Response(self.serializer_class(self.model.load(), context={"request": request}).data)

    def patch(self, request):
        instance = self.model.load()
        serializer = self.serializer_class(instance, data=request.data, partial=True, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        ActivityLog.record(ActivityLog.Action.UPDATED, self.entity, str(instance), request.user.username)
        return Response(serializer.data)

    put = patch


class AdminProfileView(_SingletonAdminView):
    model = Profile
    serializer_class = ProfileSerializer
    entity = "profile"


class AdminSiteSettingsView(_SingletonAdminView):
    model = SiteSettings
    serializer_class = SiteSettingsSerializer
    entity = "settings"
