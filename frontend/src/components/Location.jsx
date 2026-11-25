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
    <section className="card">
      <h2>Step 1 — Location</h2>

      <label className="field">
        Floor
        <select
          value={floor}
          onChange={(e) => set({ floor: e.target.value, room: "" })}
        >
          <option value="">Select floor…</option>
          {FLOORS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </label>

      <div className="field">
        <span className="field-label">Room</span>
        {!floor && <p className="muted">Pick a floor first.</p>}
        {floor && loading && <p className="muted">Checking availability…</p>}
        {floor && (
          <div className="room-grid" role="radiogroup" aria-label="Select a room">
            {rooms.map((r) => {
              const isSelected = room === r;
              const occ = roomOccupancy[r];
              const roomCapacity = occ?.memberCount ?? MEMBER_BY_ROOM[r] ?? 0;
              const filled = occ?.filled ?? 0;
              const left = roomCapacity - filled;
              const isFull = roomCapacity > 0 && filled >= roomCapacity;

              return (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isFull}
                  className={`room-btn ${isSelected ? "selected" : ""} ${
                    isFull ? "full" : ""
                  } ${left > 0 && filled > 0 ? "partial" : ""}`}
                  onClick={() => set({ room: r })}
                >
                  <span className="room-number">{r}</span>
                  <span className="room-status">
                    {isFull
                      ? "Full"
                      : filled === 0
                      ? `${roomCapacity} space${roomCapacity === 1 ? "" : "s"} free`
                      : `${filled}/${roomCapacity} filled · ${left} left`}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <label className="field">
        Number of members
        <input type="number" value={spaceLeft || ""} disabled readOnly />
        <small className="muted">
          {room
            ? spaceLeft > 0
              ? `Room ${room}: ${spaceLeft} slot(s) available of ${memberCount}`
              : `Room ${room} is now full — pick another`
            : "Pick a room to see its capacity"}
        </small>
      </label>

      <div className="actions">
        <button disabled={!canContinue} onClick={onNext}>
          Continue →
        </button>
      </div>
    </section>
  );
};

export default Location;