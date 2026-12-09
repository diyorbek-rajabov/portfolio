from django.contrib import admin

from .models import Experience


@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin):
    list_display = ("role_en", "company", "start_date", "end_date", "is_current", "order")
    list_editable = ("order",)
    search_fields = ("role_en", "company")
