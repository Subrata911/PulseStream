from django.contrib import admin
from .models import Song


@admin.register(Song)
class SongAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "artist_name", "genre", "language", "duration_seconds", "is_approved", "created_at")
    list_filter = ("genre", "language", "is_approved")
    search_fields = ("title", "artist_name", "album_name")
