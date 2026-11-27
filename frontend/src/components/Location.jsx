import { FLOORS, MEMBER_BY_ROOM, ROOMS_BY_FLOOR } from "../libs/data";
import { useBookingPresence } from "../hooks/useBookingPresence";
import { useEffect } from "react";

export const memberCountForRoom = (room) =>
  room ? MEMBER_BY_ROOM[room] ?? 0 : 0;

const Location = ({
  value,
  onChange,
  onNext,
  roomOccupancy = {},
  loading = false,
  spaceLeft = 0,
  presence = {},
  sessionId = null,
}) => {
  const { floor, room } = value;
  // const rooms = floor ? ROOMS_BY_FLOOR[floor] : [];

  function getRoomsForFloor(floor, map) {
    if (!floor) return [];
    const target = String(floor).trim().toLowerCase();
    const key = Object.keys(map).find(
      (k) => k.trim().toLowerCase() === target
    );
    return key ? map[key] : [];
  }

  const rooms = getRoomsForFloor(floor, ROOMS_BY_FLOOR);

  const memberCount = memberCountForRoom(room);

  const set = (patch) => onChange({ ...value, ...patch });
  const canContinue = Boolean(floor && room && spaceLeft >= 1);

  return (
    <section className="card animate-fade-slide">
      <header className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Step 1 · Floor & Room</h2>
        <p className="text-slate-500 text-sm mt-1">
          Choose a floor and a room. Rooms show how many slots are still open.
        </p>
      </header>

      {/* Floor */}
      <label className="block mb-6">
        <span className="label">Floor</span>
        <div className="relative">
          <select
            value={floor}
            onChange={(e) => set({ floor: e.target.value, room: "" })}
            className="input appearance-none pr-10"
          >
            <option value="">Select floor…</option>
            {FLOORS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
            ▾
          </span>
        </div>
      </label>

      {/* Rooms */}
      <div className="mb-6">
        <span className="label">Room</span>

        {!floor && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-500 text-sm">
            Pick a floor to see available rooms
          </div>
        )}

        {floor && loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {rooms.map((r) => (
              <div key={r} className="h-24 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        )}

        {floor && !loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {rooms.map((r) => {
              const isSelected = room === r;
              const occ = roomOccupancy[r];
              const roomCapacity = occ?.memberCount ?? MEMBER_BY_ROOM[r] ?? 0;
              const filled = occ?.filled ?? 0;
              const left = roomCapacity - filled;
              const isFull = roomCapacity > 0 && filled >= roomCapacity;

              // Presence: is SOMEONE ELSE holding this room?
              const held = presence[String(r)];
              const heldByOther = held && held.sessionId !== sessionId;
              const beingFilled = heldByOther && !isFull;

              // Show "Being filled…" ONLY on rooms the current user hasn't selected
              const showBeingFilled = beingFilled && !isSelected;

              // Tone palette
              const tone = isFull
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : filled > 0
                ? "border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-400 hover:bg-amber-100"
                : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100";

              const selectedTone =
                "border-brand-500 bg-brand-50 text-brand-800 ring-2 ring-brand-300";
              const disabledTone =
                "border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed";

              return (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-disabled={isFull}
                  disabled={isFull}
                  onClick={() => set({ room: r })}
                  className={[
                    "group relative rounded-xl border-2 p-4 text-left transition-all duration-150",
                    isFull ? disabledTone : isSelected ? selectedTone : tone,
                    !isFull && "active:scale-[.97]",
                  ].join(" ")}
                >
                  {/* Animated dashed ring — only when SOMEONE ELSE is filling this room */}
                  {showBeingFilled && (
                    <svg
                      aria-hidden
                      className="pointer-events-none absolute -inset-0.5 w-[calc(100%+4px)] h-[calc(100%+4px)]"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                    >
                      <rect
                        x="1" y="1"
                        width="98" height="98"
                        rx="10" ry="10"
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="2"
                        strokeDasharray="8 6"
                        className="animate-marching-ants"
                      />
                    </svg>
                  )}
                  
                  <div className="flex items-start justify-between">
                    <span className="text-xl font-bold">{r}</span>

                    {isFull && (
                      <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                        Full
                      </span>
                    )}

                    {!isFull && showBeingFilled && (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 animate-badge-pulse motion-reduce:animate-none">
                        Being filled…
                      </span>
                    )}

                    {!isFull && !showBeingFilled && filled > 0 && (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        {left} left
                      </span>
                    )}

                    {!isFull && !showBeingFilled && filled === 0 && (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        Free
                      </span>
                    )}
                  </div>

                  <p className="text-xs mt-2 opacity-80">
                    {isFull
                      ? "No space left"
                      : showBeingFilled
                      ? "Someone is filling this room"
                      : `${filled} / ${roomCapacity} filled`}
                  </p>

                  {/* Occupancy bar */}
                  <div className="mt-3 h-1.5 w-full rounded-full bg-white/60 overflow-hidden">
                    <div
                      className={[
                        "h-full transition-all duration-500",
                        isFull
                          ? "bg-rose-400"
                          : showBeingFilled
                          ? "bg-amber-400 animate-badge-pulse motion-reduce:animate-none"
                          : filled > 0
                          ? "bg-amber-400"
                          : "bg-emerald-400",
                      ].join(" ")}
                      style={{
                        width: `${roomCapacity ? (filled / roomCapacity) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Slots summary */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500 font-semibold">
            Slots available
          </p>
          <p className="text-slate-700 text-sm mt-0.5">
            {room
              ? `Room ${room} · ${spaceLeft} of ${memberCount} open`
              : "Pick a room to see capacity"}
          </p>
        </div>
        <div className={[
          "px-4 py-2 rounded-lg font-bold text-lg tabular-nums",
          spaceLeft > 0 ? "bg-brand-600 text-white" : "bg-slate-300 text-slate-600",
        ].join(" ")}>
          {spaceLeft}
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <button disabled={!canContinue} onClick={onNext} className="btn-primary">
          Continue
          <span aria-hidden>→</span>
        </button>
      </div>
    </section>
  );
};

export default Location;