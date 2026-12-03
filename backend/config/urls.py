# pyrefly: ignore[missing-import]
from django.conf import settings
# pyrefly: ignore[missing-import]
from django.conf.urls.static import static
# pyrefly: ignore[missing-import]
from django.contrib import admin
# pyrefly: ignore[missing-import]
from django.urls import include, path
from .views import health_check

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="api-health"),
    path("api/", include("music.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
