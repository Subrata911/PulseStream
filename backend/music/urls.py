from django.urls import path
from .views import list_songs, search_songs

urlpatterns = [
    path("songs/", list_songs, name="songs-list"),
    path("songs/search/", search_songs, name="songs-search"),
]
