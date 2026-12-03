# pyrefly: ignore[missing-import]
from django.db import connection
# pyrefly: ignore[missing-import]
from rest_framework.decorators import api_view, permission_classes
# pyrefly: ignore[missing-import]
from rest_framework.permissions import AllowAny
# pyrefly: ignore[missing-import]
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    """Verify Django REST API and MySQL database connectivity."""
    db_status = "disconnected"
    db_version = None
    db_name = None

    with connection.cursor() as cursor:
        cursor.execute("SELECT VERSION(), DATABASE()")
        row = cursor.fetchone()
        if row:
            db_status = "connected"
            db_version = row[0]
            db_name = row[1]

    return Response(
        {
            "status": "ok",
            "service": "Music Streaming System API",
            "database": {
                "engine": "MySQL",
                "status": db_status,
                "name": db_name,
                "version": db_version,
            },
        }
    )
