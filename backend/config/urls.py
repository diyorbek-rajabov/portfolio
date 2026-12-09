from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

from apps.core.views import health, media_file

admin.site.site_header = "Portfolio — Django Admin"
admin.site.site_title = "Portfolio Admin"

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/health/", health, name="health"),
    path("api/auth/", include("apps.core.auth_urls")),
    path("api/public/", include("config.public_urls")),
    path("api/admin/", include("config.admin_urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
]

if settings.STORAGES["default"]["BACKEND"] == "apps.core.storage.DatabaseMediaStorage":
    urlpatterns += [re_path(r"^media/(?P<path>.+)$", media_file, name="media-file")]
elif settings.SERVE_MEDIA:
    urlpatterns += [
        re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
    ]
