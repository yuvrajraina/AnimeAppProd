import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock,
  ExternalLink,
  Heart,
  Play,
  Radio,
  ShieldCheck,
  Star,
  Trophy,
  Tv,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";

import { getAnimeDetail } from "../api/animeApi";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import useFavorites from "../hooks/useFavorites";

const FALLBACK_IMAGE =
  "https://placehold.co/500x700/12131c/f4f1ea?text=Anime";

function joinNames(items) {
  return items?.map((item) => item.name).join(", ") || "N/A";
}

function DetailPage() {
  const { animeId } = useParams();
  const [anime, setAnime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    let isCurrent = true;

    async function fetchDetail() {
      setLoading(true);
      setError("");

      try {
        const data = await getAnimeDetail(animeId);
        if (isCurrent) {
          setAnime(data.anime);
        }
      } catch (err) {
        const message =
          err.response?.data?.error || "Could not load anime details.";
        if (isCurrent) {
          setError(message);
          setAnime(null);
        }
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    }

    fetchDetail();

    return () => {
      isCurrent = false;
    };
  }, [animeId]);

  const relatedAnime = useMemo(() => {
    if (!anime?.relations) {
      return [];
    }

    return anime.relations
      .flatMap((relation) =>
        (relation.entry || []).map((entry) => ({
          ...entry,
          relation: relation.relation,
        }))
      )
      .slice(0, 8);
  }, [anime]);

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <main className="detail-page">
        <RouterLink className="back-link" to="/">
          <ArrowLeft size={18} aria-hidden="true" />
          Back to search
        </RouterLink>
        <ErrorMessage message={error} />
      </main>
    );
  }

  if (!anime) {
    return (
      <main className="detail-page">
        <RouterLink className="back-link" to="/">
          <ArrowLeft size={18} aria-hidden="true" />
          Back to search
        </RouterLink>
        <ErrorMessage message="No anime data found." />
      </main>
    );
  }

  const imageUrl =
    anime.images?.jpg?.large_image_url ||
    anime.images?.jpg?.image_url ||
    anime.images?.webp?.large_image_url ||
    FALLBACK_IMAGE;
  const title = anime.title_english || anime.title || "Untitled anime";
  const genres = joinNames(anime.genres);
  const studios = joinNames(anime.studios);
  const producers = joinNames(anime.producers);
  const trailerUrl = anime.trailer?.embed_url;
  const saved = isFavorite(anime.mal_id);

  return (
    <main className="detail-page">
      <RouterLink className="back-link" to="/">
        <ArrowLeft size={18} aria-hidden="true" />
        Back to search
      </RouterLink>

      <section
        className="details-hero"
        style={{ "--hero-image": `url("${imageUrl}")` }}
      >
        <div className="details-poster-frame">
          <img className="details-image" src={imageUrl} alt={title} />
        </div>

        <div className="details-content">
          <p className="eyebrow">
            <Tv size={14} aria-hidden="true" />
            {anime.type || "Anime"}
          </p>
          <h1>{title}</h1>
          <p className="muted-title">{anime.title_japanese || anime.title}</p>

          <div className="genre-row">
            {(anime.genres || []).slice(0, 5).map((genre) => (
              <span key={genre.mal_id || genre.name}>{genre.name}</span>
            ))}
          </div>

          <div className="detail-actions">
            <button
              className={`primary-button ${saved ? "saved" : ""}`}
              type="button"
              onClick={() => toggleFavorite(anime)}
            >
              <Heart size={18} aria-hidden="true" />
              {saved ? "Saved to favorites" : "Save favorite"}
            </button>
            {anime.url && (
              <a
                className="secondary-button"
                href={anime.url}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={18} aria-hidden="true" />
                MyAnimeList
              </a>
            )}
          </div>

          <div className="stats-grid">
            <div>
              <span>
                <Star size={14} aria-hidden="true" />
                Score
              </span>
              <strong>{anime.score || "N/A"}</strong>
            </div>
            <div>
              <span>
                <Trophy size={14} aria-hidden="true" />
                Rank
              </span>
              <strong>{anime.rank ? `#${anime.rank}` : "N/A"}</strong>
            </div>
            <div>
              <span>
                <Radio size={14} aria-hidden="true" />
                Episodes
              </span>
              <strong>{anime.episodes || "N/A"}</strong>
            </div>
            <div>
              <span>
                <ShieldCheck size={14} aria-hidden="true" />
                Status
              </span>
              <strong>{anime.status || "N/A"}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="detail-layout">
        <article className="synopsis-panel">
          <p className="eyebrow">
            <Play size={14} aria-hidden="true" />
            Story
          </p>
          <h2>Synopsis</h2>
          <p>{anime.synopsis || "No synopsis available."}</p>
        </article>

        <aside className="info-panel">
          <p className="eyebrow">
            <ShieldCheck size={14} aria-hidden="true" />
            Details
          </p>
          <h2>Info</h2>
          <dl>
            <div>
              <dt>
                <Tv size={14} aria-hidden="true" />
                Genres
              </dt>
              <dd>{genres}</dd>
            </div>
            <div>
              <dt>
                <Building2 size={14} aria-hidden="true" />
                Studios
              </dt>
              <dd>{studios}</dd>
            </div>
            <div>
              <dt>
                <Users size={14} aria-hidden="true" />
                Producers
              </dt>
              <dd>{producers}</dd>
            </div>
            <div>
              <dt>
                <CalendarDays size={14} aria-hidden="true" />
                Aired
              </dt>
              <dd>{anime.aired?.string || "N/A"}</dd>
            </div>
            <div>
              <dt>
                <Clock size={14} aria-hidden="true" />
                Duration
              </dt>
              <dd>{anime.duration || "N/A"}</dd>
            </div>
            <div>
              <dt>
                <ShieldCheck size={14} aria-hidden="true" />
                Rating
              </dt>
              <dd>{anime.rating || "N/A"}</dd>
            </div>
          </dl>
        </aside>
      </section>

      {trailerUrl && (
        <section className="trailer-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <Play size={14} aria-hidden="true" />
                Preview
              </p>
              <h2>Trailer</h2>
            </div>
          </div>
          <iframe
            title={`${title} trailer`}
            src={trailerUrl}
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </section>
      )}

      {anime.streaming?.length > 0 && (
        <section className="link-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <Play size={14} aria-hidden="true" />
                Watch
              </p>
              <h2>Streaming links</h2>
            </div>
          </div>
          <div className="link-list">
            {anime.streaming.map((stream) => (
              <a
                key={`${stream.name}-${stream.url}`}
                href={stream.url}
                target="_blank"
                rel="noreferrer"
              >
                {stream.name}
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}

      {relatedAnime.length > 0 && (
        <section className="link-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <SparkLinkIcon />
                Connections
              </p>
              <h2>Related titles</h2>
            </div>
          </div>
          <div className="related-list">
            {relatedAnime.map((entry) =>
              entry.type?.toLowerCase() === "anime" ? (
                <RouterLink
                  key={`${entry.mal_id}-${entry.name}`}
                  to={`/anime/${entry.mal_id}`}
                >
                  <span>{entry.relation}</span>
                  <strong>{entry.name}</strong>
                </RouterLink>
              ) : (
                <a
                  key={`${entry.mal_id}-${entry.name}`}
                  href={entry.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{entry.relation}</span>
                  <strong>{entry.name}</strong>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              )
            )}
          </div>
        </section>
      )}
    </main>
  );
}

function SparkLinkIcon() {
  return <ExternalLink size={14} aria-hidden="true" />;
}

export default DetailPage;
