const FLOORS = ["1st Floor", "2nd Floor", "3rd Floor", "4th Floor"];

const ROOMS_BY_FLOOR = {
  "1st Floor": ["101", "102", "103", "104"],
  "2nd Floor": ["201", "202", "203", "204"],
  "3rd Floor": ["301", "302", "303", "304"],
  "4th Floor": ["401", "402", "403", "404"],
};

const MEMBER_BY_ROOM = {
  "101": 3, "102": 3, "103": 4, "104": 4,
  "201": 3, "202": 3, "203": 4, "204": 4,
  "301": 3, "302": 3, "303": 4, "304": 4,
  "401": 3, "402": 3, "403": 4, "404": 4,
};

export const memberCountForRoom = (room) =>
  room ? MEMBER_BY_ROOM[room] ?? 0 : 0;

const Location = ({
  value,
  onChange,
  onNext,
  roomOccupancy = {},
  loading = false,
  spaceLeft = 0,
}) => {
  const { floor, room } = value;
  const rooms = floor ? ROOMS_BY_FLOOR[floor] : [];
  const memberCount = memberCountForRoom(room);

  const set = (patch) => onChange({ ...value, ...patch });
  const canContinue = Boolean(floor && room && spaceLeft >= 1);

  return (
    <section className="card animate-fade-slide">
      <header className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Step 1 · Location</h2>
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

              // Color palette: full = red, partial = amber, free = emerald
              const tone = isFull
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : filled > 0
                ? "border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-400 hover:bg-amber-100"
                : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100";

              const selectedTone = "border-brand-500 bg-brand-50 text-brand-800 ring-2 ring-brand-300";
              const disabledTone = "border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed";

              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={isFull}
                  onClick={() => set({ room: r })}
                  className={[
                    "group relative rounded-xl border-2 p-4 text-left transition-all duration-150",
                    isFull ? disabledTone : isSelected ? selectedTone : tone,
                    !isFull && "active:scale-[.97]",
                  ].join(" ")}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xl font-bold">{r}</span>
                    {isFull && (
                      <span className="badge bg-rose-100 text-rose-700">Full</span>
                    )}
                    {!isFull && filled > 0 && (
                      <span className="badge bg-amber-100 text-amber-800">{left} left</span>
                    )}
                    {!isFull && filled === 0 && (
                      <span className="badge bg-emerald-100 text-emerald-700">Free</span>
                    )}
                  </div>

                  <p className="text-xs mt-2 opacity-80">
                    {isFull
                      ? "No space left"
                      : `${filled} / ${roomCapacity} filled`}
                  </p>

                  {/* Occupancy bar */}
                  <div className="mt-3 h-1.5 w-full rounded-full bg-white/60 overflow-hidden">
                    <div
                      className={[
                        "h-full transition-all duration-500",
                        isFull ? "bg-rose-400" : filled > 0 ? "bg-amber-400" : "bg-emerald-400",
                      ].join(" ")}
                      style={{ width: `${roomCapacity ? (filled / roomCapacity) * 100 : 0}%` }}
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