import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export async function searchAnime(query, page = 1, filters = {}) {
  const response = await api.get("/anime/search/", {
    params: {
      q: query,
      page,
      ...filters,
    },
  });

  return response.data;
}

export async function getTopAnime(page = 1, filters = {}) {
  const response = await api.get("/anime/top/", {
    params: {
      page,
      ...filters,
    },
  });

  return response.data;
}

export async function getAnimeDetail(animeId) {
  const response = await api.get(`/anime/${animeId}/`);

  return response.data;
}

export async function getRandomAnime() {
  const response = await api.get("/anime/random/");

  return response.data;
}
