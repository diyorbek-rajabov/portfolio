"""Read-only public API consumed by the portfolio frontend."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.contact.views import ContactCreateView
from apps.education.views import PublicEducationViewSet
from apps.experience.views import PublicExperienceViewSet
from apps.profiles.views import PublicSiteView
from apps.projects.views import PublicProjectViewSet
from apps.services.views import PublicServiceViewSet
from apps.skills.views import PublicSkillCategoryViewSet

router = DefaultRouter()
router.register("projects", PublicProjectViewSet, basename="public-project")
router.register("skills", PublicSkillCategoryViewSet, basename="public-skill")
router.register("experience", PublicExperienceViewSet, basename="public-experience")
router.register("education", PublicEducationViewSet, basename="public-education")
router.register("services", PublicServiceViewSet, basename="public-service")

urlpatterns = [
    path("site/", PublicSiteView.as_view(), name="public-site"),
    path("contact/", ContactCreateView.as_view(), name="public-contact"),
    path("", include(router.urls)),
]
