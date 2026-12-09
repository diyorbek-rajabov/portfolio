"""Staff-only management API consumed by the custom admin dashboard."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.contact.views import AdminContactMessageViewSet
from apps.core.views import DashboardView
from apps.education.views import AdminEducationViewSet
from apps.experience.views import AdminExperienceViewSet
from apps.profiles.views import AdminProfileView, AdminSiteSettingsView
from apps.projects.views import AdminProjectImageViewSet, AdminProjectViewSet, AdminTechnologyViewSet
from apps.services.views import AdminServiceViewSet
from apps.skills.views import AdminSkillCategoryViewSet, AdminSkillViewSet

router = DefaultRouter()
router.register("projects", AdminProjectViewSet, basename="admin-project")
router.register("project-images", AdminProjectImageViewSet, basename="admin-project-image")
router.register("technologies", AdminTechnologyViewSet, basename="admin-technology")
router.register("skill-categories", AdminSkillCategoryViewSet, basename="admin-skill-category")
router.register("skills", AdminSkillViewSet, basename="admin-skill")
router.register("experience", AdminExperienceViewSet, basename="admin-experience")
router.register("education", AdminEducationViewSet, basename="admin-education")
router.register("services", AdminServiceViewSet, basename="admin-service")
router.register("messages", AdminContactMessageViewSet, basename="admin-message")

urlpatterns = [
    path("dashboard/", DashboardView.as_view(), name="admin-dashboard"),
    path("profile/", AdminProfileView.as_view(), name="admin-profile"),
    path("site-settings/", AdminSiteSettingsView.as_view(), name="admin-site-settings"),
    path("", include(router.urls)),
]
