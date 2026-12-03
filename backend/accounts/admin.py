# pyrefly: ignore[missing-import]
from django.contrib import admin
# pyrefly: ignore[missing-import]
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin configuration for custom User model."""

    list_display = ("id", "email", "full_name", "role", "is_email_verified", "is_blocked", "is_active")
    list_filter = ("role", "is_email_verified", "is_blocked", "is_active")
    search_fields = ("email", "full_name", "username", "phone")
    ordering = ("-created_at",)
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Profile & Status", {"fields": ("full_name", "phone", "role", "is_email_verified", "is_blocked")}),
    )
