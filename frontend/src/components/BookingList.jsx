import { useEffect, useState } from "react";
import axiosInstance from "../libs/axiosInstance";
import { API_PATHS } from "../libs/apiPaths";
import { useNavigate } from "react-router-dom";

export default function BookingList({ reloadKey }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    axiosInstance
      .get(API_PATHS.BOOKING.GET_BOOKING)
      .then(({ data }) => { if (!cancelled) setBookings(data.bookings ?? []); })
      .catch((e) => {
        if (!cancelled) setError(e.response?.data?.message || e.message || "Failed to load");
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [reloadKey]);

  return (
    <section className="card animate-fade-slide">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Registered rooms</h2>
          <p className="text-slate-500 text-sm mt-1">
            {bookings.length} booking{bookings.length === 1 ? "" : "s"} on record
          </p>
        </div>
      </header>

      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-sm">
          {error}
        </p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500 text-sm">No registrations yet, be the first!</p>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <ul className="space-y-3">
          {bookings.map((b) => {
            const spaceLeft = b.spaceLeft ?? b.memberCount - b.filledCount;
            const isFull = spaceLeft === 0;
            return (
              <li
                key={b._id}
                className="rounded-xl border border-slate-200 p-4 hover:border-brand-300 hover:shadow-md transition-all"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900">
                        Room {b.room}
                      </h3>
                      <span className="badge bg-slate-100 text-slate-600">
                        {b.floor}
                      </span>
                      {isFull ? (
                        <span className="badge bg-rose-100 text-rose-700">Full</span>
                      ) : (
                        <span className="badge bg-emerald-100 text-emerald-700">
                          {spaceLeft} left
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {b.filledCount}/{b.memberCount} filled · {new Date(b.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {/* Occupancy bar */}
                  <div className="w-full sm:w-40">
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={[
                          "h-full transition-all duration-500",
                          isFull ? "bg-rose-400" : spaceLeft < b.memberCount ? "bg-amber-400" : "bg-emerald-400",
                        ].join(" ")}
                        style={{ width: `${b.memberCount ? (b.filledCount / b.memberCount) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                <ul className="mt-3 grid sm:grid-cols-2 gap-1.5">
                  {(b.members ?? []).map((m) => (
                    <li
                      key={m._id ?? m.enumber}
                      className="flex items-center gap-2 text-sm text-slate-700"
                    >
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold">
                        {m.name?.[0]?.toUpperCase() ?? "?"}
                      </span>
                      <span className="truncate">{m.name}</span>
                      <span className="text-slate-400 text-xs truncate">({m.enumber})</span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}

      <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full text-center bg-blue-500 p-4 mt-4 rounded-xl text-white"
          >
          Back
      </button>

    </section>
  );
}