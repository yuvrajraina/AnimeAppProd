import { CalendarDays, Heart, Star, Tv } from "lucide-react";
import { Link } from "react-router-dom";

const FALLBACK_IMAGE =
  "https://placehold.co/500x700/12131c/f4f1ea?text=Anime";

function AnimeCard({ anime, isFavorite, onToggleFavorite, variant = "default" }) {
  const imageUrl =
    anime.images?.jpg?.image_url ||
    anime.images?.webp?.image_url ||
    anime.image_url ||
    FALLBACK_IMAGE;
  const title = anime.title_english || anime.title || "Untitled anime";
  const score = anime.score || "N/A";
  const episodes = anime.episodes || "N/A";
  const type = anime.type || "N/A";
  const year = anime.year || anime.aired?.prop?.from?.year;

  return (
    <article className={`anime-card anime-card-${variant}`}>
      <Link className="anime-card-link" to={`/anime/${anime.mal_id}`}>
        <div className="poster-wrap">
          <img src={imageUrl} alt={title} loading="lazy" />
          <span className="score-badge">
            <Star size={14} aria-hidden="true" />
            {score}
          </span>
        </div>

        <div className="anime-card-content">
          <h3>{title}</h3>
          <div className="card-meta">
            <span>
              <Tv size={13} aria-hidden="true" />
              {type}
            </span>
            {year && (
              <span>
                <CalendarDays size={13} aria-hidden="true" />
                {year}
              </span>
            )}
            <span>{episodes} eps</span>
          </div>
        </div>
      </Link>

      {onToggleFavorite && (
        <button
          className={`favorite-button ${isFavorite ? "active" : ""}`}
          type="button"
          aria-label={isFavorite ? `Remove ${title} from favorites` : `Save ${title}`}
          onClick={() => onToggleFavorite(anime)}
        >
          <Heart size={18} aria-hidden="true" />
        </button>
      )}
    </article>
  );
}

export default AnimeCard;
