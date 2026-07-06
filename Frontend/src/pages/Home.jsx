import { useEffect, useMemo, useState } from "react";
import { getAllMovies } from "../api/endpoints";
import MovieCard from "../components/MovieCard";
import "./Home.css";

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("all");

  useEffect(() => {
    console.log("Fetching movies...");
    getAllMovies()
      .then((res) => setMovies(res.data || []))
      .catch(() => setError("Couldn't load movies. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  const genres = useMemo(() => {
    const set = new Set(movies.map((m) => m.genre).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [movies]);

  const filtered = movies.filter((m) => {
    const matchesSearch = m.name?.toLowerCase().includes(search.toLowerCase());
    const matchesGenre = genre === "all" || m.genre === genre;
    return matchesSearch && matchesGenre;
  });

  return (
    <div className="page">
      <div className="container">
        <section className="hero">
          <h1 className="display hero-title">Now Showing</h1>
          <p className="hero-sub">Pick a film, choose a showtime, grab your seats.</p>
        </section>

        <div className="filters">
          <input
            type="text"
            placeholder="Search movies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={genre} onChange={(e) => setGenre(e.target.value)}>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g === "all" ? "All genres" : g}
              </option>
            ))}
          </select>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="empty-state">Loading movies…</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>No movies match your search.</p>
          </div>
        ) : (
          <div className="movie-grid">
            {filtered.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
