import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAllMovies, getShowsByMovie } from "../api/endpoints";
import "./MovieDetails.css";

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([getAllMovies(), getShowsByMovie(id)])
      .then(([moviesRes, showsRes]) => {
        const found = (moviesRes.data || []).find((m) => String(m.id) === String(id));
        setMovie(found || null);
        setShows(showsRes.data || []);
      })
      .catch(() => setError("Couldn't load this movie's showtimes."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page container"><p className="empty-state">Loading…</p></div>;

  if (!movie) {
    return (
      <div className="page container">
        <div className="empty-state">
          <p>Movie not found.</p>
          <button className="btn btn-outline" onClick={() => navigate("/")}>
            Back to movies
          </button>
        </div>
      </div>
    );
  }

  const groupedByDate = shows.reduce((acc, show) => {
    const date = show.showTime?.slice(0, 10) || "Unknown date";
    acc[date] = acc[date] || [];
    acc[date].push(show);
    return acc;
  }, {});

  return (
    <div className="page">
      <div className="container movie-details">
        <div className="details-header">
          {movie.posterUrl ? (
            <img
              src={movie.posterUrl}
              alt={`${movie.name} poster`}
              className="poster-lg-img"
              onError={(e) => {
                e.target.style.display = "none";
                e.target.nextSibling.style.display = "flex";
              }}
            />
          ) : null}
          <div className="poster-lg display" style={movie.posterUrl ? { display: "none" } : undefined}>
            {movie.name?.[0]}
          </div>
          <div>
            <h1 className="display movie-details-title">{movie.name}</h1>
            <div className="movie-meta">
              {movie.genre && <span className="badge badge-gold">{movie.genre}</span>}
              {movie.language && <span className="badge badge-muted">{movie.language}</span>}
              {movie.duration && <span className="badge badge-muted">{movie.duration} min</span>}
            </div>
            {movie.description && <p className="movie-description">{movie.description}</p>}
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <h2 className="display showtimes-title">Showtimes</h2>

        {Object.keys(groupedByDate).length === 0 ? (
          <div className="empty-state">
            <p>No showtimes scheduled for this movie yet.</p>
          </div>
        ) : (
          Object.entries(groupedByDate).map(([date, dateShows]) => (
            <div key={date} className="show-date-group">
              <h3 className="show-date">{date}</h3>
              <div className="show-list">
                {dateShows.map((show) => (
                  <button
                    key={show.id}
                    className="show-stub card"
                    onClick={() => navigate(`/book/${show.id}`)}
                  >
                    <span className="show-time">
                      {show.showTime?.slice(11, 16) || "--:--"}
                    </span>
                    <span className="show-theater">{show.theater?.theaterName}</span>
                    <span className="show-price">₹{show.price}</span>
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
