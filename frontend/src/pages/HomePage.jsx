import {
  Clock3,
  Compass,
  Flame,
  Heart,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getRandomAnime, getTopAnime, searchAnime } from "../api/animeApi";
import AnimeCard from "../components/AnimeCard";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import Pagination from "../components/Pagination";
import SearchBar from "../components/SearchBar";
import useFavorites from "../hooks/useFavorites";

const RECENT_SEARCHES_KEY = "anime-simple:recent-searches";

const DEFAULT_FILTERS = {
  type: "",
  status: "",
  rating: "",
  order_by: "score",
  sort: "desc",
};

const BROWSE_OPTIONS = [
  ["bypopularity", "Popular"],
  ["airing", "Airing now"],
  ["upcoming", "Upcoming"],
  ["favorite", "Most favorited"],
];

function getPoster(anime) {
  return (
    anime.images?.jpg?.large_image_url ||
    anime.images?.jpg?.image_url ||
    anime.images?.webp?.large_image_url ||
    anime.image_url ||
    ""
  );
}

function cleanFilters(filters) {
  return Object.entries(filters).reduce((params, [key, value]) => {
    if (value) {
      params[key] = value;
    }

    return params;
  }, {});
}

function readRecentSearches() {
  try {
    const stored = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveRecentSearches(searches) {
  try {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches));
  } catch {
    // Recent searches are optional and should not block the app.
  }
}

function topFiltersFrom(filters, browseFilter) {
  return cleanFilters({
    type: filters.type,
    rating: filters.rating,
    filter: browseFilter,
  });
}

function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [lastSearch, setLastSearch] = useState("");
  const [animeList, setAnimeList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [lastVisiblePage, setLastVisiblePage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [randomLoading, setRandomLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("top");
  const [browseFilter, setBrowseFilter] = useState("bypopularity");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);
  const { favorites, isFavorite, toggleFavorite, clearFavorites } = useFavorites();

  const ambientPosters = useMemo(
    () => animeList.slice(0, 5).map(getPoster).filter(Boolean),
    [animeList]
  );

  const resultTitle = useMemo(() => {
    if (mode === "search" && lastSearch) {
      return `Results for "${lastSearch}"`;
    }

    const activeBrowse = BROWSE_OPTIONS.find(([value]) => value === browseFilter);
    return activeBrowse ? activeBrowse[1] : "Top anime";
  }, [browseFilter, lastSearch, mode]);

  useEffect(() => {
    async function loadInitialTopAnime() {
      setLoading(true);
      setError("");

      try {
        const data = await getTopAnime(1, { filter: "bypopularity" });
        const pagination = data.pagination || {};
        setAnimeList(data.results || []);
        setCurrentPage(pagination.current_page || 1);
        setHasNextPage(Boolean(pagination.has_next_page));
        setLastVisiblePage(pagination.last_visible_page || 1);
      } catch (err) {
        const message = err.response?.data?.error || "Could not load popular anime.";
        setError(message);
        setAnimeList([]);
      } finally {
        setLoading(false);
      }
    }

    loadInitialTopAnime();
  }, []);

  function rememberSearch(searchText) {
    const nextSearches = [
      searchText,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== searchText.toLowerCase()
      ),
    ].slice(0, 5);

    setRecentSearches(nextSearches);
    saveRecentSearches(nextSearches);
  }

  async function fetchAnime(searchText, pageNumber = 1) {
    setMode("search");
    setLoading(true);
    setError("");

    try {
      const data = await searchAnime(searchText, pageNumber, cleanFilters(filters));
      const pagination = data.pagination || {};
      setAnimeList(data.results || []);
      setCurrentPage(pagination.current_page || pageNumber);
      setHasNextPage(Boolean(pagination.has_next_page));
      setLastVisiblePage(pagination.last_visible_page || pageNumber);
      setLastSearch(searchText);
      rememberSearch(searchText);
    } catch (err) {
      const message = err.response?.data?.error || "Something went wrong.";
      setError(message);
      setAnimeList([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchTopAnime(pageNumber = 1, nextBrowseFilter = browseFilter) {
    setMode("top");
    setLoading(true);
    setError("");
    setBrowseFilter(nextBrowseFilter);

    try {
      const data = await getTopAnime(
        pageNumber,
        topFiltersFrom(filters, nextBrowseFilter)
      );
      const pagination = data.pagination || {};
      setAnimeList(data.results || []);
      setCurrentPage(pagination.current_page || pageNumber);
      setHasNextPage(Boolean(pagination.has_next_page));
      setLastVisiblePage(pagination.last_visible_page || pageNumber);
    } catch (err) {
      const message = err.response?.data?.error || "Could not load top anime.";
      setError(message);
      setAnimeList([]);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(event) {
    event.preventDefault();

    if (!query.trim()) {
      setError("Please enter an anime name.");
      return;
    }

    fetchAnime(query.trim(), 1);
  }

  function handlePageChange(newPage) {
    if (mode === "search") {
      fetchAnime(lastSearch, newPage);
      return;
    }

    fetchTopAnime(newPage);
  }

  async function handleRandomAnime() {
    setRandomLoading(true);
    setError("");

    try {
      const data = await getRandomAnime();
      if (data.anime?.mal_id) {
        navigate(`/anime/${data.anime.mal_id}`);
      }
    } catch (err) {
      const message = err.response?.data?.error || "Could not find a random anime.";
      setError(message);
    } finally {
      setRandomLoading(false);
    }
  }

  return (
    <main className="page home-page">
      <section className="hero-shell">
        <div className="hero-copy">
          <p className="eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            Anime Simple
          </p>
          <h1>Find your next anime obsession</h1>
          <p className="hero-lede">
            Search the catalog, browse what is moving, and save the titles that
            look impossible to ignore.
          </p>

          <SearchBar
            query={query}
            setQuery={setQuery}
            filters={filters}
            setFilters={setFilters}
            onSearch={handleSearch}
            loading={loading}
          />

          <div className="hero-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={handleRandomAnime}
              disabled={randomLoading}
            >
              <Shuffle size={18} aria-hidden="true" />
              {randomLoading ? "Finding..." : "Surprise me"}
            </button>
            <span className="hero-note">
              <Flame size={15} aria-hidden="true" />
              Live picks from Jikan
            </span>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          {ambientPosters.length > 0 ? (
            ambientPosters.map((poster, index) => (
              <div
                className={`hero-poster hero-poster-${index + 1}`}
                key={`${poster}-${index}`}
                style={{ backgroundImage: `url("${poster}")` }}
              />
            ))
          ) : (
            <>
              <div className="hero-poster hero-poster-1 placeholder-poster" />
              <div className="hero-poster hero-poster-2 placeholder-poster" />
              <div className="hero-poster hero-poster-3 placeholder-poster" />
            </>
          )}
          <div className="hero-art-caption">Poster-powered discovery</div>
        </div>
      </section>

      <section className="browse-actions" aria-label="Browse anime lists">
        <span className="toolbar-label">
          <Compass size={16} aria-hidden="true" />
          Browse
        </span>
        {BROWSE_OPTIONS.map(([value, label]) => (
          <button
            key={value}
            className={mode === "top" && browseFilter === value ? "active" : ""}
            type="button"
            onClick={() => fetchTopAnime(1, value)}
            disabled={loading}
          >
            {label}
          </button>
        ))}
      </section>

      {recentSearches.length > 0 && (
        <section className="recent-searches" aria-label="Recent searches">
          <span>
            <Clock3 size={15} aria-hidden="true" />
            Recent
          </span>
          {recentSearches.map((searchText) => (
            <button
              key={searchText}
              type="button"
              onClick={() => {
                setQuery(searchText);
                fetchAnime(searchText, 1);
              }}
            >
              {searchText}
            </button>
          ))}
        </section>
      )}

      {favorites.length > 0 && (
        <section className="favorites-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <Heart size={14} aria-hidden="true" />
                Watchlist
              </p>
              <h2>Saved favorites</h2>
            </div>
            <button className="text-button" type="button" onClick={clearFavorites}>
              <Trash2 size={16} aria-hidden="true" />
              Clear all
            </button>
          </div>
          <div className="anime-grid compact-grid">
            {favorites.slice(0, 4).map((anime) => (
              <AnimeCard
                key={anime.mal_id}
                anime={anime}
                isFavorite={isFavorite(anime.mal_id)}
                onToggleFavorite={toggleFavorite}
                variant="compact"
              />
            ))}
          </div>
        </section>
      )}

      <section className="results-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <Flame size={14} aria-hidden="true" />
              Explore
            </p>
            <h2>{resultTitle}</h2>
          </div>
          {!loading && animeList.length > 0 && (
            <span className="results-count">{animeList.length} titles</span>
          )}
        </div>

        {loading && <Loading />}
        {error && <ErrorMessage message={error} />}

        {!loading && !error && animeList.length === 0 && (
          <div className="empty-state">
            <Sparkles size={30} aria-hidden="true" />
            <h3>No anime found</h3>
            <p>Try a different title or loosen the filters.</p>
          </div>
        )}

        {!loading && !error && animeList.length > 0 && (
          <>
            <div className="anime-grid">
              {animeList.map((anime) => (
                <AnimeCard
                  key={anime.mal_id}
                  anime={anime}
                  isFavorite={isFavorite(anime.mal_id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              hasNextPage={hasNextPage}
              lastVisiblePage={lastVisiblePage}
              onPageChange={handlePageChange}
              loading={loading}
            />
          </>
        )}
      </section>
    </main>
  );
}

export default HomePage;
