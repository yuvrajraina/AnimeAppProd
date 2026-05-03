import requests

from django.http import JsonResponse
from django.views.decorators.http import require_GET

JIKAN_URL = "https://api.jikan.moe/v4"
DEFAULT_LIMIT = 12
MAX_LIMIT = 24

SEARCH_FILTERS = {
    "type",
    "status",
    "rating",
    "order_by",
    "sort",
    "genres",
    "genres_exclude",
    "start_date",
    "end_date",
    "min_score",
    "max_score",
}

TOP_FILTERS = {
    "type",
    "filter",
    "rating",
}


def _positive_int(value, default, maximum=None):
    try:
        number = int(value)
    except (TypeError, ValueError):
        return default

    number = max(1, number)
    if maximum is not None:
        number = min(number, maximum)
    return number


def _jikan_get(path, params=None):
    try:
        response = requests.get(f"{JIKAN_URL}{path}", params=params, timeout=10)
    except requests.exceptions.RequestException:
        return None, JsonResponse(
            {"error": "Could not reach the anime service. Please try again."},
            status=503,
        )

    if response.status_code == 429:
        return None, JsonResponse(
            {"error": "The anime service is busy. Please wait a moment and try again."},
            status=429,
        )

    if response.status_code == 404:
        return None, JsonResponse({"error": "Anime not found."}, status=404)

    try:
        response.raise_for_status()
    except requests.exceptions.RequestException:
        return None, JsonResponse(
            {"error": "Could not fetch anime data right now."},
            status=502,
        )

    return response.json(), None


def _pagination_payload(data):
    pagination = data.get("pagination") or {}
    return {
        "current_page": pagination.get("current_page", 1),
        "has_next_page": pagination.get("has_next_page", False),
        "last_visible_page": pagination.get("last_visible_page", 1),
        "items": pagination.get("items", {}),
    }


@require_GET
def health_check(request):
    return JsonResponse({"status": "ok", "service": "anime-simple"})


@require_GET
def search_anime(request):
    query = request.GET.get("q", "").strip()
    page = _positive_int(request.GET.get("page"), 1)
    limit = _positive_int(request.GET.get("limit"), DEFAULT_LIMIT, MAX_LIMIT)

    if not query:
        return JsonResponse({"error": "Please enter an anime name."}, status=400)

    params = {
        "q": query,
        "page": page,
        "limit": limit,
        "sfw": "true",
    }

    for key in SEARCH_FILTERS:
        value = request.GET.get(key, "").strip()
        if value:
            params[key] = value

    data, error = _jikan_get("/anime", params=params)
    if error:
        return error

    return JsonResponse(
        {
            "results": data.get("data", []),
            "pagination": _pagination_payload(data),
        }
    )


@require_GET
def top_anime(request):
    page = _positive_int(request.GET.get("page"), 1)
    limit = _positive_int(request.GET.get("limit"), DEFAULT_LIMIT, MAX_LIMIT)

    params = {
        "page": page,
        "limit": limit,
        "sfw": "true",
    }

    for key in TOP_FILTERS:
        value = request.GET.get(key, "").strip()
        if value:
            params[key] = value

    data, error = _jikan_get("/top/anime", params=params)
    if error:
        return error

    return JsonResponse(
        {
            "results": data.get("data", []),
            "pagination": _pagination_payload(data),
        }
    )


@require_GET
def anime_detail(request, anime_id):
    data, error = _jikan_get(f"/anime/{anime_id}/full")
    if error:
        return error

    return JsonResponse({"anime": data.get("data", {})})


@require_GET
def random_anime(request):
    data, error = _jikan_get("/random/anime")
    if error:
        return error

    anime = data.get("data") or {}
    if not anime:
        return JsonResponse({"error": "No random anime was returned."}, status=502)

    return JsonResponse({"anime": anime})
