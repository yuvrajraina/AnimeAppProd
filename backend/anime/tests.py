from unittest.mock import Mock, patch

from django.test import TestCase
from django.urls import reverse


def jikan_response(payload, status_code=200):
    response = Mock()
    response.status_code = status_code
    response.json.return_value = payload
    response.raise_for_status.return_value = None
    return response


class AnimeApiTests(TestCase):
    def test_search_requires_query(self):
        response = self.client.get(reverse("search_anime"))

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["error"], "Please enter an anime name.")

    @patch("anime.views.requests.get")
    def test_search_returns_results_and_pagination(self, mock_get):
        mock_get.return_value = jikan_response(
            {
                "data": [{"mal_id": 1, "title": "Naruto"}],
                "pagination": {
                    "current_page": 1,
                    "has_next_page": True,
                    "last_visible_page": 5,
                },
            }
        )

        response = self.client.get(
            reverse("search_anime"),
            {"q": "naruto", "type": "tv", "page": "2"},
        )

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["results"][0]["title"], "Naruto")
        self.assertTrue(body["pagination"]["has_next_page"])
        mock_get.assert_called_once()
        self.assertEqual(mock_get.call_args.kwargs["params"]["q"], "naruto")
        self.assertEqual(mock_get.call_args.kwargs["params"]["type"], "tv")

    @patch("anime.views.requests.get")
    def test_top_anime_uses_safe_defaults(self, mock_get):
        mock_get.return_value = jikan_response(
            {
                "data": [{"mal_id": 20, "title": "Frieren"}],
                "pagination": {"current_page": 1, "has_next_page": False},
            }
        )

        response = self.client.get(reverse("top_anime"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["results"][0]["title"], "Frieren")
        params = mock_get.call_args.kwargs["params"]
        self.assertEqual(params["limit"], 12)
        self.assertEqual(params["sfw"], "true")

    @patch("anime.views.requests.get")
    def test_detail_handles_not_found(self, mock_get):
        mock_get.return_value = jikan_response({}, status_code=404)

        response = self.client.get(reverse("anime_detail", args=[999999]))

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["error"], "Anime not found.")
