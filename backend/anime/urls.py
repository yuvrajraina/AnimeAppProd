from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.health_check, name="health_check"),
    path("anime/search/", views.search_anime, name="search_anime"),
    path("anime/top/", views.top_anime, name="top_anime"),
    path("anime/random/", views.random_anime, name="random_anime"),
    path("anime/<int:anime_id>/", views.anime_detail, name="anime_detail"),
]
