import { useCallback, useMemo, useState } from "react";

const STORAGE_KEY = "anime-simple:favorites";

function readFavorites() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveFavorites(nextFavorites) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextFavorites));
  } catch {
    // Favorites are a convenience feature; the app should keep working without storage.
  }
}

export function toFavoriteAnime(anime) {
  return {
    mal_id: anime.mal_id,
    title: anime.title_english || anime.title || "Untitled anime",
    image_url:
      anime.images?.jpg?.image_url ||
      anime.images?.webp?.image_url ||
      "",
    score: anime.score || null,
    episodes: anime.episodes || null,
    type: anime.type || null,
    status: anime.status || null,
  };
}

export default function useFavorites() {
  const [favorites, setFavorites] = useState(readFavorites);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((anime) => anime.mal_id)),
    [favorites]
  );

  const isFavorite = useCallback(
    (animeId) => favoriteIds.has(Number(animeId)),
    [favoriteIds]
  );

  const toggleFavorite = useCallback((anime) => {
    setFavorites((currentFavorites) => {
      const animeId = Number(anime.mal_id);
      const exists = currentFavorites.some((item) => item.mal_id === animeId);
      const nextFavorites = exists
        ? currentFavorites.filter((item) => item.mal_id !== animeId)
        : [toFavoriteAnime(anime), ...currentFavorites].slice(0, 50);

      saveFavorites(nextFavorites);
      return nextFavorites;
    });
  }, []);

  const clearFavorites = useCallback(() => {
    saveFavorites([]);
    setFavorites([]);
  }, []);

  return {
    favorites,
    isFavorite,
    toggleFavorite,
    clearFavorites,
  };
}
