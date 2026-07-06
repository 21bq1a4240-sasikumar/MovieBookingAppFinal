import { Link } from "react-router-dom";
import "./MovieCard.css";

// Deterministic gradient per movie so cards look distinct without real posters
const GRADIENTS = [
  "linear-gradient(160deg, #3a2a1a, #17110b)",
  "linear-gradient(160deg, #2a1a2f, #120b17)",
  "linear-gradient(160deg, #1a2a2a, #0b1717)",
  "linear-gradient(160deg, #2a1a1a, #170b0b)",
  "linear-gradient(160deg, #1a1f2a, #0b0d17)",
];

function gradientFor(id) {
  const n = typeof id === "number" ? id : (id || "").length;
  return GRADIENTS[n % GRADIENTS.length];
}

export default function MovieCard({ movie }) {
  return (
    <Link to={`/movies/${movie.id}`} className="movie-card card">
      <div className="poster" style={!movie.posterUrl ? { background: gradientFor(movie.id) } : undefined}>
        {movie.posterUrl ? (
          <img
            src={movie.posterUrl}
            alt={`${movie.name} poster`}
            className="poster-img"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
        ) : null}
        <span
          className="poster-initial display"
          style={movie.posterUrl ? { display: "none", background: gradientFor(movie.id) } : undefined}
        >
          {movie.name?.[0] || "?"}
        </span>
      </div>
      <div className="movie-card-body">
        <h3 className="movie-title">{movie.name}</h3>
        <div className="movie-meta">
          {movie.genre && <span className="badge badge-gold">{movie.genre}</span>}
          {movie.language && <span className="badge badge-muted">{movie.language}</span>}
        </div>
        {movie.duration && (
          <p className="movie-duration">{movie.duration} min</p>
        )}
      </div>
    </Link>
  );
}
