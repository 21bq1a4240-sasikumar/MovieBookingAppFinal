import { useEffect, useState } from "react";
import { getUserBookings, cancelBooking } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import "./MyBookings.css";

const STATUS_BADGE = {
  PENDING: "badge-muted",
  CONFIRMED: "badge-gold",
  CANCELLED: "badge-red",
};

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);

  const load = () => {
    setLoading(true);
    getUserBookings(user.userId)
      .then((res) => setBookings(res.data || []))
      .catch(() => setError("Couldn't load your bookings."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = async (id) => {
    setActingId(id);
    try {
      await cancelBooking(id);
      load();
    } catch {
      setError("Couldn't cancel that booking — it may be too close to showtime.");
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="display bookings-title">My Bookings</h1>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="empty-state">Loading…</p>
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <p>You haven't booked any shows yet.</p>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map((b) => (
              <div key={b.id} className="card booking-row">
                <div>
                  <p className="booking-movie">{b.show?.movie?.name}</p>
                  <p className="booking-meta">
                    {b.show?.theater?.theaterName} · {b.show?.showTime?.slice(0, 16).replace("T", " ")}
                  </p>
                  <p className="booking-meta">Seats: {b.seatNumbers?.join(", ")}</p>
                </div>
                <div className="booking-side">
                  <span className={`badge ${STATUS_BADGE[b.bookingStatus] || "badge-muted"}`}>
                    {b.bookingStatus}
                  </span>
                  <p className="booking-price">₹{b.price}</p>
                  {b.bookingStatus !== "CANCELLED" && (
                    <button
                      className="btn btn-danger"
                      onClick={() => handleCancel(b.id)}
                      disabled={actingId === b.id}
                    >
                      {actingId === b.id ? "Cancelling…" : "Cancel"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
