import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getAllShows,
  getShowBookings,
  createBooking,
  confirmBooking,
  cancelBooking,
} from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import "./Booking.css";

const SEATS_PER_ROW = 10;

function rowLabel(index) {
  return String.fromCharCode(65 + index); // A, B, C...
}

export default function Booking() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [show, setShow] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState(new Set());
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([getAllShows(), getShowBookings(showId)])
      .then(([showsRes, bookingsRes]) => {
        const found = (showsRes.data || []).find((s) => String(s.id) === String(showId));
        setShow(found || null);

        const occupied = new Set();
        (bookingsRes.data || []).forEach((b) => {
          if (b.bookingStatus !== "CANCELLED") {
            (b.seatNumbers || []).forEach((seat) => occupied.add(seat));
          }
        });
        setOccupiedSeats(occupied);
      })
      .catch(() => setError("Couldn't load this show. It may no longer exist."))
      .finally(() => setLoading(false));
  }, [showId]);

  const seatRows = useMemo(() => {
    const capacity = show?.theater?.theaterCapacity || 0;
    const rows = Math.ceil(capacity / SEATS_PER_ROW) || 0;
    const grid = [];
    let remaining = capacity;
    for (let r = 0; r < rows; r++) {
      const count = Math.min(SEATS_PER_ROW, remaining);
      remaining -= count;
      grid.push(
        Array.from({ length: count }, (_, c) => `${rowLabel(r)}${c + 1}`)
      );
    }
    return grid;
  }, [show]);

  const toggleSeat = (seat) => {
    if (occupiedSeats.has(seat)) return;
    setSelectedSeats((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat]
    );
  };

  const total = (show?.price || 0) * selectedSeats.length;

  const handleBook = async () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/book/${showId}` } } });
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await createBooking({
        showId: show.id,
        userId: user.userId,
        numberOfSeats: selectedSeats.length,
        seatNumbers: selectedSeats,
      });
      setConfirmedBooking(res.data);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Booking failed. The seat(s) may have just been taken — try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const res = await confirmBooking(confirmedBooking.id);
      setConfirmedBooking(res.data);
    } catch {
      setError("Couldn't confirm the booking.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    setSubmitting(true);
    try {
      await cancelBooking(confirmedBooking.id);
      navigate("/my-bookings");
    } catch {
      setError("Couldn't cancel the booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page container"><p className="empty-state">Loading seats…</p></div>;

  if (!show) {
    return (
      <div className="page container">
        <div className="empty-state">
          <p>{error || "Show not found."}</p>
        </div>
      </div>
    );
  }

  if (confirmedBooking) {
    const isConfirmed = confirmedBooking.bookingStatus === "CONFIRMED";
    return (
      <div className="page container">
        <div className="ticket card">
          <span className={`badge ${isConfirmed ? "badge-gold" : "badge-muted"}`}>
            {confirmedBooking.bookingStatus}
          </span>
          <h2 className="display ticket-title">{show.movie?.name}</h2>
          <p className="ticket-line">{show.theater?.theaterName} · {show.showTime?.slice(0, 16).replace("T", " ")}</p>
          <p className="ticket-line">Seats: {confirmedBooking.seatNumbers?.join(", ")}</p>
          <p className="ticket-total">₹{confirmedBooking.price}</p>
          {error && <div className="error-banner">{error}</div>}
          <div className="ticket-actions">
            {!isConfirmed && (
              <button className="btn btn-primary" onClick={handleConfirm} disabled={submitting}>
                Confirm & pay
              </button>
            )}
            <button className="btn btn-danger" onClick={handleCancel} disabled={submitting}>
              Cancel booking
            </button>
            <button className="btn btn-outline" onClick={() => navigate("/my-bookings")}>
              View my bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="booking-header">
          <h1 className="display">{show.movie?.name}</h1>
          <p className="booking-sub">
            {show.theater?.theaterName} · {show.showTime?.slice(0, 16).replace("T", " ")} · ₹{show.price}/seat
          </p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="theater">
          <div className="screen">SCREEN</div>
          <div className="seat-grid">
            {seatRows.map((row, i) => (
              <div className="seat-row" key={i}>
                <span className="row-label">{rowLabel(i)}</span>
                {row.map((seat) => {
                  const occupied = occupiedSeats.has(seat);
                  const selected = selectedSeats.includes(seat);
                  return (
                    <button
                      key={seat}
                      className={`seat ${occupied ? "seat-occupied" : ""} ${selected ? "seat-selected" : ""}`}
                      onClick={() => toggleSeat(seat)}
                      disabled={occupied}
                      title={seat}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div className="legend">
            <span><i className="seat" /> Available</span>
            <span><i className="seat seat-selected" /> Selected</span>
            <span><i className="seat seat-occupied" /> Taken</span>
          </div>
        </div>

        <div className="booking-footer card">
          <div>
            <p className="footer-label">Selected seats</p>
            <p className="footer-seats">{selectedSeats.length ? selectedSeats.join(", ") : "None yet"}</p>
          </div>
          <div>
            <p className="footer-label">Total</p>
            <p className="footer-total">₹{total}</p>
          </div>
          <button
            className="btn btn-primary"
            disabled={selectedSeats.length === 0 || submitting}
            onClick={handleBook}
          >
            {submitting ? "Booking…" : "Book seats"}
          </button>
        </div>
      </div>
    </div>
  );
}
