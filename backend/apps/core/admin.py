from django.contrib import admin

from .models import ActivityLog


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ("created_at", "action", "entity", "label", "actor")
    list_filter = ("action", "entity")
    search_fields = ("label", "actor")
    readonly_fields = ("created_at", "action", "entity", "label", "actor")
