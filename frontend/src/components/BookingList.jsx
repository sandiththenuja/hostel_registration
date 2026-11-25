import { useEffect, useState } from "react";
import axiosInstance from "../libs/axiosInstance";
import { API_PATHS } from "../libs/apiPaths";

export default function BookingList({ reloadKey }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    axiosInstance
      .get(API_PATHS.BOOKING.GET_BOOKING)
      .then(({ data }) => {
        if (!cancelled) setBookings(data.bookings ?? []);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.response?.data?.message || e.message || "Failed to load");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <section className="card">
      <h2>Booked rooms</h2>
      {loading && <p className="muted">Loading…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && bookings.length === 0 && (
        <p className="muted">No bookings yet.</p>
      )}

      {!loading && !error && bookings.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Floor</th>
              <th>Room</th>
              <th>Filled</th>
              <th>Space left</th>
              <th>Members</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => {
              const spaceLeft = b.spaceLeft ?? b.memberCount - b.filledCount;
              return (
                <tr key={b._id}>
                  <td>{b.floor}</td>
                  <td>{b.room}</td>
                  <td>
                    {b.filledCount}/{b.memberCount}
                  </td>
                  <td>
                    {spaceLeft === 0 ? (
                      <span className="badge-full">Full</span>
                    ) : (
                      <span className="badge-open">{spaceLeft} left</span>
                    )}
                  </td>
                  <td>
                    <ul className="members-inline">
                      {(b.members ?? []).map((m) => (
                        <li key={m._id ?? m.email}>
                          {m.name}{" "}
                          <span className="muted">({m.email})</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>{new Date(b.createdAt).toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}