from django.db import models


class Song(models.Model):
    """Locally uploaded full-length audio track stored in MySQL."""

    title = models.CharField(max_length=200)
    artist_name = models.CharField(max_length=150)
    album_name = models.CharField(max_length=150, blank=True, default="Single")
    genre = models.CharField(max_length=80, blank=True, default="Music")
    language = models.CharField(max_length=80, blank=True, default="Hindi")
    duration_seconds = models.PositiveIntegerField(default=0)
    release_year = models.CharField(max_length=10, blank=True, default="")
    audio_file = models.FileField(upload_to="songs/audio/")
    cover_image = models.ImageField(upload_to="songs/covers/", blank=True, null=True)
    play_count = models.PositiveIntegerField(default=0)
    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "songs"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} - {self.artist_name}"
