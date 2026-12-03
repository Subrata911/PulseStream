# pyrefly: ignore[missing-import]
from django.contrib.auth.models import AbstractUser
# pyrefly: ignore[missing-import]
from django.db import models


class User(AbstractUser):
    """Custom user model supporting Listener, Artist, and Admin roles."""

    class Role(models.TextChoices):
        USER = "user", "User"
        ARTIST = "artist", "Artist"
        ADMIN = "admin", "Admin"

    full_name = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.USER)
    is_email_verified = models.BooleanField(default=False)
    is_blocked = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username", "full_name"]

    class Meta:
        db_table = "users"

    def __str__(self):
        return f"{self.full_name} ({self.email})"
