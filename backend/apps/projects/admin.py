from django.contrib import admin

from .models import Project, ProjectImage, Technology


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 0


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title_en", "slug", "order", "is_featured", "is_published", "updated_at")
    list_editable = ("order", "is_featured", "is_published")
    list_filter = ("is_published", "is_featured")
    search_fields = ("title_en", "title_uz", "slug")
    prepopulated_fields = {"slug": ("title_en",)}
    filter_horizontal = ("technologies",)
    inlines = [ProjectImageInline]


@admin.register(Technology)
class TechnologyAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "icon")
    search_fields = ("name",)
