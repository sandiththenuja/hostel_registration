import { useEffect, useMemo, useRef, useState, memo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "../libs/axiosInstance";
import { API_PATHS } from "../libs/apiPaths";
import { FLOORS } from "../libs/data";

function floorRank(floor) {
  const list = Array.isArray(FLOORS) ? FLOORS : [];
  const needle = String(floor ?? "").trim().toLowerCase();
  const i = list.findIndex(
    (f) => String(f).trim().toLowerCase() === needle
  );
  return i === -1 ? 999 : i;
}

export default function BookingPaid({ reloadKey }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [togglingPaid, setTogglingPaid] = useState({});   // { [memberId]: true } while in-flight

  // Flash message from RegisterPage: navigate("/view", { state: { flash, type } })
  const flash = location.state?.flash;
  const flashType = location.state?.type ?? "success";

  const [visible, setVisible] = useState(Boolean(flash));
  const clearedRef = useRef(false);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(() => new Set());

  useEffect(() => {
    if (flash) {
      setVisible(true);
      clearedRef.current = false;
    }
  }, [flash]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => {
      setVisible(false);
      if (!clearedRef.current) {
        clearedRef.current = true;
        navigate(location.pathname, { replace: true, state: {} });
      }
    }, 20000);
    return () => clearTimeout(t);
  }, [flash, navigate, location.pathname]);

  // Fetch bookings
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
          setError(
            e.response?.data?.message || e.message || "Failed to load"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Filter by query — memoized so typing doesn't re-group or re-sort
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter((b) => {
      if (String(b.room).includes(q)) return true;
      if (b.floor?.toLowerCase().includes(q)) return true;
      return (b.members ?? []).some(
        (m) =>
          m.name?.toLowerCase().includes(q) ||
          m.enumber?.toLowerCase().includes(q)
      );
    });
  }, [bookings, query]);

  // Group by floor, ordered by FLOORS
  const byFloor = useMemo(() => {
    const map = new Map();
    for (const b of filtered) {
      const key = b.floor ?? "Unknown Floor";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(b);
    }
    return [...map.entries()].sort(
      ([a], [b]) => floorRank(a) - floorRank(b)
    );
  }, [filtered]);

  const toggleFloor = (floor) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(floor)) next.delete(floor);
      else next.add(floor);
      return next;
    });
  };

  const collapseAll = () => setCollapsed(new Set(byFloor.map(([f]) => f)));

  const dismissFlash = () => {
    setVisible(false);
    if (!clearedRef.current) {
      clearedRef.current = true;
      navigate(location.pathname, { replace: true, state: {} });
    }
  };

  const togglePaid = async (bookingId, memberId, currentPaid) => {
  const nextPaid = !currentPaid;
  setTogglingPaid((prev) => ({ ...prev, [memberId]: true }));

  // Optimistic update
  setBookings((prev) =>
    prev.map((b) =>
      b._id !== bookingId
        ? b
        : {
            ...b,
            members: b.members.map((m) =>
              m._id === memberId ? { ...m, paid: nextPaid } : m
            ),
          }
    )
  );

  try {
    await axiosInstance.patch(
      `${API_PATHS.BOOKING.SET_MEMBER_PAID}/${bookingId}/members/${memberId}/paid`,
      { paid: nextPaid }
    );
  } catch (e) {
    // Revert on failure
    setBookings((prev) =>
      prev.map((b) =>
        b._id !== bookingId
          ? b
          : {
              ...b,
              members: b.members.map((m) =>
                m._id === memberId ? { ...m, paid: currentPaid } : m
              ),
            }
      )
    );
    alert(e.response?.data?.message || "Failed to update paid status");
  } finally {
    setTogglingPaid((prev) => {
      const next = { ...prev };
      delete next[memberId];
      return next;
    });
  }
};

  return (
    <section className="card animate-fade-slide">
      {/* Flash banner — one-shot, auto-dismiss 5 s, dismissible */}
      {visible && flash && (
        <div
          role="status"
          aria-live="polite"
          className={[
            "mb-6 rounded-xl border px-5 py-3 animate-pop-in shadow-sm flex items-start gap-3",
            flashType === "error"
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-800",
          ].join(" ")}
        >
          <span
            className={[
              "inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs shrink-0 mt-0.5",
              flashType === "error" ? "bg-rose-500" : "bg-emerald-500",
            ].join(" ")}
            aria-hidden
          >
            {flashType === "error" ? "!" : "✓"}
          </span>
          <div className="flex-1 text-sm">{flash}</div>
          <button
            type="button"
            onClick={dismissFlash}
            aria-label="Dismiss message"
            className="text-current/70 hover:text-current text-lg leading-none px-1"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate("/")}
          aria-label="Back to registration"
          className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-blue-500 text-white text-xl hover:bg-blue-600 transition"
        >
          ←
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold text-slate-900 truncate">
            Registered rooms
          </h2>
          <p className="text-slate-500 text-sm">
            {filtered.length} of {bookings.length} room
            {bookings.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {/* Search and collapse controls */}
      {!loading && !error && bookings.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search room, name or E-number…"
              className="input pl-9"
              aria-label="Search rooms"
            />
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden
            >
            </span>
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 px-1"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={collapseAll}
            className="btn-ghost text-sm"
          >
            Collapse all
          </button>
        </div>
      )}

      {/* Loading skeletons */}
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-xl bg-slate-100 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="rounded-lg bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-sm">
          {error}
        </p>
      )}

      {/* Empty collection */}
      {!loading && !error && bookings.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500 text-sm">
            No registrations yet, be the first!
          </p>
        </div>
      )}

      {/* Empty after filter */}
      {!loading && !error && bookings.length > 0 && filtered.length === 0 && (
        <div className="text-center py-10">
          <p className="text-slate-500 text-sm">
            No rooms match “{query}”.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-2 text-brand-600 text-sm font-semibold hover:underline"
          >
            Clear search
          </button>
        </div>
      )}

      {/* Grouped by floor */}
      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {byFloor.map(([floor, rooms]) => {
            const isCollapsed = collapsed.has(floor);
            const memberTotal = rooms.reduce(
              (n, b) => n + (b.filledCount ?? 0),
              0
            );
            const totalBeds = rooms.reduce(
              (n, b) => n + (b.memberCount ?? 0),
              0
            );
            const spaceLeftTotal = totalBeds - memberTotal;

            return (
              <section
                key={floor}
                className="rounded-xl border border-slate-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleFloor(floor)}
                  aria-expanded={!isCollapsed}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-slate-50 hover:bg-slate-100 transition text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={[
                        "inline-block text-slate-500 transition-transform",
                        isCollapsed ? "-rotate-90" : "rotate-0",
                      ].join(" ")}
                      aria-hidden
                    >
                      ▼
                    </span>
                    <h3 className="font-bold text-slate-900 truncate">
                      {floor}
                    </h3>
                    <span className="badge bg-slate-200 text-slate-700">
                      {rooms.length} room{rooms.length === 1 ? "" : "s"}
                    </span>
                    {spaceLeftTotal === 0 ? (
                      <span className="badge bg-rose-100 text-rose-700">
                        Full
                      </span>
                    ) : (
                      <span className="badge bg-emerald-100 text-emerald-700">
                        {spaceLeftTotal} left
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 whitespace-nowrap">
                    {memberTotal} / {totalBeds} filled
                  </span>
                </button>

                {!isCollapsed && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 p-3 bg-white">
                    {rooms.map((b) => (
                      <RoomCard
                        key={b._id}
                        booking={b}
                        togglingPaid={togglingPaid}
                        onTogglePaid={togglePaid}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ---------- Room card — memoized so collapse toggles don't re-render every card ---------- */
const RoomCard = memo(function RoomCard({ booking: b, togglingPaid, onTogglePaid }) {
  const spaceLeft = b.spaceLeft ?? b.memberCount - b.filledCount;
  const isFull = spaceLeft === 0;
  const isEmpty = (b.filledCount ?? 0) === 0;
  const pct = b.memberCount ? (b.filledCount / b.memberCount) * 100 : 0;

  return (
    <div className="rounded-xl border border-slate-200 p-4 hover:border-brand-300 hover:shadow-md transition-all bg-white">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-bold text-slate-900">Room {b.room}</h4>
            {isFull ? (
              <span className="badge bg-rose-100 text-rose-700">Full</span>
            ) : isEmpty ? (
              <span className="badge bg-slate-100 text-slate-600">Empty</span>
            ) : (
              <span className="badge bg-emerald-100 text-emerald-700">
                {spaceLeft} left
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {b.filledCount}/{b.memberCount} filled ·{" "}
            {new Date(b.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Occupancy bar */}
      <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={[
            "h-full transition-all duration-500",
            isFull
              ? "bg-rose-400"
              : spaceLeft < b.memberCount
              ? "bg-amber-400"
              : "bg-emerald-400",
          ].join(" ")}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Members */}
      <ul className="mt-3 space-y-1">
        {(b.members ?? []).map((m) => {
          const busy = Boolean(togglingPaid?.[m._id]);
          return (
            <li
              key={m._id ?? m.enumber}
              className="flex items-center gap-2 text-sm text-slate-700 min-w-0"
            >
              <span className="truncate flex-1">{m.name}</span>
              <span className="text-slate-400 text-xs">
                ({m.enumber ?? "—"})
              </span>
              <button
                type="button"
                onClick={() => onTogglePaid(b._id, m._id, Boolean(m.paid))}
                disabled={busy || m.paid}
                aria-pressed={Boolean(m.paid)}
                aria-label={m.paid ? "Mark as unpaid" : "Mark as paid"}
                className={[
                  "shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold transition",
                  m.paid
                    ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 cursor-not-allowed"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  busy ? "opacity-50 cursor-wait" : "",
                ].join(" ")}
              >
                {busy ? (
                  <span className={`inline-block w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin ${m.paid ? 'cursor-not-allowed' : 'cursor-pointer'}`} />
                ) : m.paid ? (
                  "✓ Paid"
                ) : (
                  "Unpaid"
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
});