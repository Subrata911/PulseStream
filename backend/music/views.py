from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .services import fetch_full_songs, fetch_home_sections


def _parse_int(value: str | None, default: int, minimum: int = 0, maximum: int = 50) -> int:
    try:
        parsed = int(value) if value is not None else default
    except ValueError:
        return default
    return max(minimum, min(parsed, maximum))


@api_view(["GET"])
@permission_classes([AllowAny])
def list_songs(request):
    """Return curated full-length song sections or paginated tracks from Audius."""
    grouped = request.query_params.get("grouped", "false").lower() == "true"
    genre = request.query_params.get("genre", "").strip()
    language = request.query_params.get("language", "").strip()
    limit = _parse_int(request.query_params.get("limit"), 24, minimum=1, maximum=40)
    offset = _parse_int(request.query_params.get("offset"), 0, minimum=0, maximum=500)

    try:
        if grouped and not genre and not language:
            sections = fetch_home_sections()
            return Response(
                {
                    "source": "Audius Full-Length Public API",
                    "sections": sections,
                }
            )

        result = fetch_full_songs(
            genre=genre,
            language=language,
            limit=limit,
            offset=offset,
        )
        return Response({"source": "audius", **result})
    except RuntimeError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)


@api_view(["GET"])
@permission_classes([AllowAny])
def search_songs(request):
    """Search full-length songs by keyword, genre, or language with pagination."""
    query = request.query_params.get("q", "").strip()
    genre = request.query_params.get("genre", "").strip()
    language = request.query_params.get("language", "").strip()
    limit = _parse_int(request.query_params.get("limit"), 24, minimum=1, maximum=40)
    offset = _parse_int(request.query_params.get("offset"), 0, minimum=0, maximum=500)

    if not query and not genre and not language:
        return Response(
            {"detail": "Provide at least one search query ('q'), 'genre', or 'language'."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        result = fetch_full_songs(
            query=query,
            genre=genre,
            language=language,
            limit=limit,
            offset=offset,
        )
        return Response({"source": "audius", "query": query, **result})
    except RuntimeError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)
