import { LoaderCircle, Search, SlidersHorizontal } from "lucide-react";

const TYPE_OPTIONS = [
  ["", "Any type"],
  ["tv", "TV"],
  ["movie", "Movie"],
  ["ova", "OVA"],
  ["special", "Special"],
  ["ona", "ONA"],
  ["music", "Music"],
];

const STATUS_OPTIONS = [
  ["", "Any status"],
  ["airing", "Airing"],
  ["complete", "Complete"],
  ["upcoming", "Upcoming"],
];

const RATING_OPTIONS = [
  ["", "Any rating"],
  ["g", "G"],
  ["pg", "PG"],
  ["pg13", "PG-13"],
  ["r17", "R-17"],
];

const SORT_OPTIONS = [
  ["score:desc", "Top score"],
  ["popularity:asc", "Most popular"],
  ["start_date:desc", "Newest"],
  ["title:asc", "A-Z"],
];

function SearchBar({ query, setQuery, filters, setFilters, onSearch, loading }) {
  function updateFilter(name, value) {
    if (name === "sortPreset") {
      const [orderBy, sort] = value.split(":");
      setFilters((current) => ({ ...current, order_by: orderBy, sort }));
      return;
    }

    setFilters((current) => ({ ...current, [name]: value }));
  }

  const sortPreset = `${filters.order_by}:${filters.sort}`;

  return (
    <form className="search-panel" onSubmit={onSearch}>
      <div className="search-row">
        <label className="search-input-wrap">
          <span>Search catalog</span>
          <div className="field-shell">
            <Search size={20} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try Naruto, One Piece, Frieren..."
            />
          </div>
        </label>
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? (
            <LoaderCircle className="spin-icon" size={18} aria-hidden="true" />
          ) : (
            <Search size={18} aria-hidden="true" />
          )}
          {loading ? "Searching" : "Search"}
        </button>
      </div>

      <div className="filter-heading">
        <SlidersHorizontal size={15} aria-hidden="true" />
        Fine tune discovery
      </div>

      <div className="filter-grid">
        <label>
          <span>Type</span>
          <select
            value={filters.type}
            onChange={(event) => updateFilter("type", event.target.value)}
          >
            {TYPE_OPTIONS.map(([value, label]) => (
              <option key={label} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Status</span>
          <select
            value={filters.status}
            onChange={(event) => updateFilter("status", event.target.value)}
          >
            {STATUS_OPTIONS.map(([value, label]) => (
              <option key={label} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Rating</span>
          <select
            value={filters.rating}
            onChange={(event) => updateFilter("rating", event.target.value)}
          >
            {RATING_OPTIONS.map(([value, label]) => (
              <option key={label} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Sort</span>
          <select
            value={sortPreset}
            onChange={(event) => updateFilter("sortPreset", event.target.value)}
          >
            {SORT_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </form>
  );
}

export default SearchBar;
