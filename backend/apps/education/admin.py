from django.contrib import admin

from .models import Education


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = ("degree_en", "institution", "start_year", "end_year", "order")
    list_editable = ("order",)
