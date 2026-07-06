import { useEffect, useState } from "react";
import {
  addMovie,
  getAllMovies,
  addTheater,
  getTheaterByLocation,
  createShow,
} from "../api/endpoints";
import "./Admin.css";

const TABS = ["Movies", "Theaters", "Shows"];

export default function Admin() {
  const [tab, setTab] = useState("Movies");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [movieForm, setMovieForm] = useState({
    name: "", description: "", genre: "", duration: "", releaseDate: "", language: "", posterUrl: "",
  });
  const [theaterForm, setTheaterForm] = useState({
    theaterName: "", theaterLocation: "", theaterCapacity: "", theaterScreenType: "",
  });
  const [showForm, setShowForm] = useState({ showTime: "", price: "", movieId: "", theaterId: "" });
  const [movies, setMovies] = useState([]);
  const [theaterSearch, setTheaterSearch] = useState("");
  const [theaters, setTheaters] = useState([]);

  useEffect(() => {
    getAllMovies().then((res) => setMovies(res.data || [])).catch(() => { });
  }, [message]);

  const notify = (msg) => {
    setMessage(msg);
    setError("");
    setTimeout(() => setMessage(""), 3000);
  };

  const fail = (err, fallback) => {
    setError(err.response?.data?.message || err.response?.data || fallback);
  };

  const submitMovie = async (e) => {
    e.preventDefault();
    try {
      await addMovie({ ...movieForm, duration: Number(movieForm.duration) });
      notify("Movie added.");
      setMovieForm({ name: "", description: "", genre: "", duration: "", releaseDate: "", language: "",posterUrl: "" });
    } catch (err) {
      fail(err, "Couldn't add movie.");
    }
  };

  const submitTheater = async (e) => {
    e.preventDefault();
    try {
      await addTheater({ ...theaterForm, theaterCapacity: Number(theaterForm.theaterCapacity) });
      notify("Theater added.");
      setTheaterForm({ theaterName: "", theaterLocation: "", theaterCapacity: "", theaterScreenType: "" });
    } catch (err) {
      fail(err, "Couldn't add theater.");
    }
  };

  const searchTheaters = async () => {
    try {
      const res = await getTheaterByLocation(theaterSearch);
      setTheaters(res.data || []);
    } catch (err) {
      fail(err, "No theaters found.");
    }
  };

  const submitShow = async (e) => {
    e.preventDefault();
    try {
      await createShow({
        showTime: showForm.showTime,
        price: Number(showForm.price),
        movieId: Number(showForm.movieId),
        theaterId: Number(showForm.theaterId),
      });
      notify("Show scheduled.");
      setShowForm({ showTime: "", price: "", movieId: "", theaterId: "" });
    } catch (err) {
      fail(err, "Couldn't create show.");
    }
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="display admin-title">Admin</h1>

        <div className="admin-tabs">
          {TABS.map((t) => (
            <button
              key={t}
              className={`admin-tab ${tab === t ? "admin-tab-active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {message && <div className="error-banner" style={{ background: "rgba(227,165,72,0.12)", borderColor: "rgba(227,165,72,0.4)", color: "var(--gold)" }}>{message}</div>}
        {error && <div className="error-banner">{error}</div>}

        {tab === "Movies" && (
          <form className="card admin-form" onSubmit={submitMovie}>
            <div className="field"><label>Name</label>
              <input value={movieForm.name} onChange={(e) => setMovieForm({ ...movieForm, name: e.target.value })} required />
            </div>
            <div className="field"><label>Description</label>
              <textarea rows={3} value={movieForm.description} onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })} />
            </div>
            <div className="field"><label>Poster URL</label>
              <input value={movieForm.posterUrl} onChange={(e) => setMovieForm({ ...movieForm, posterUrl: e.target.value })} placeholder="https://..." />
            </div>
            <div className="admin-row">
              <div className="field"><label>Genre</label>
                <input value={movieForm.genre} onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })} />
              </div>
              <div className="field"><label>Language</label>
                <input value={movieForm.language} onChange={(e) => setMovieForm({ ...movieForm, language: e.target.value })} />
              </div>
              <div className="field"><label>Duration (min)</label>
                <input type="number" value={movieForm.duration} onChange={(e) => setMovieForm({ ...movieForm, duration: e.target.value })} />
              </div>
              <div className="field"><label>Release date</label>
                <input type="date" value={movieForm.releaseDate} onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })} />
              </div>
            </div>
            <button className="btn btn-primary">Add movie</button>
          </form>
        )}

        {tab === "Theaters" && (
          <>
            <form className="card admin-form" onSubmit={submitTheater}>
              <div className="admin-row">
                <div className="field"><label>Theater name</label>
                  <input value={theaterForm.theaterName} onChange={(e) => setTheaterForm({ ...theaterForm, theaterName: e.target.value })} required />
                </div>
                <div className="field"><label>Location</label>
                  <input value={theaterForm.theaterLocation} onChange={(e) => setTheaterForm({ ...theaterForm, theaterLocation: e.target.value })} required />
                </div>
                <div className="field"><label>Capacity</label>
                  <input type="number" value={theaterForm.theaterCapacity} onChange={(e) => setTheaterForm({ ...theaterForm, theaterCapacity: e.target.value })} required />
                </div>
                <div className="field"><label>Screen type</label>
                  <input value={theaterForm.theaterScreenType} onChange={(e) => setTheaterForm({ ...theaterForm, theaterScreenType: e.target.value })} placeholder="IMAX, 2D..." />
                </div>
              </div>
              <button className="btn btn-primary">Add theater</button>
            </form>

            <div className="card admin-form">
              <div className="field"><label>Search theaters by location</label>
                <div style={{ display: "flex", gap: 10 }}>
                  <input value={theaterSearch} onChange={(e) => setTheaterSearch(e.target.value)} />
                  <button type="button" className="btn btn-outline" onClick={searchTheaters}>Search</button>
                </div>
              </div>
              {theaters.map((t) => (
                <p key={t.id} className="booking-meta">#{t.id} — {t.theaterName} ({t.theaterCapacity} seats)</p>
              ))}
            </div>
          </>
        )}

        {tab === "Shows" && (
          <form className="card admin-form" onSubmit={submitShow}>
            <div className="admin-row">
              <div className="field"><label>Movie</label>
                <select value={showForm.movieId} onChange={(e) => setShowForm({ ...showForm, movieId: e.target.value })} required>
                  <option value="">Select a movie</option>
                  {movies.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="field"><label>Theater ID</label>
                <input type="number" value={showForm.theaterId} onChange={(e) => setShowForm({ ...showForm, theaterId: e.target.value })} required />
              </div>
              <div className="field"><label>Show time</label>
                <input type="datetime-local" value={showForm.showTime} onChange={(e) => setShowForm({ ...showForm, showTime: e.target.value })} required />
              </div>
              <div className="field"><label>Price</label>
                <input type="number" value={showForm.price} onChange={(e) => setShowForm({ ...showForm, price: e.target.value })} required />
              </div>
            </div>
            <p className="booking-meta">Tip: look up theater IDs in the Theaters tab search.</p>
            <button className="btn btn-primary">Schedule show</button>
          </form>
        )}
      </div>
    </div>
  );
}
