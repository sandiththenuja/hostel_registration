const isValidMember = (m) =>
  m.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email.trim());

const Members = ({
  memberCount,           // = spaceLeft (slots the user may fill now)
  existingMembers = [],  // already booked in this room
  members,
  onChange,
  onBack,
  onSubmit,
  submitting,
  error,
}) => {
  const update = (i, patch) =>
    onChange(members.map((m, idx) => (idx === i ? { ...m, ...patch } : m)));

  const filledMembers = members.filter(isValidMember);
  const filledCount = filledMembers.length;

  const hasPartialRow = members.some(
    (m) => (m.name.trim() || m.email.trim()) && !isValidMember(m)
  );

  const emails = filledMembers.map((m) => m.email.trim().toLowerCase());
  const hasDuplicateEmail = new Set(emails).size !== emails.length;

  const canSubmit =
    filledCount >= 1 && !hasPartialRow && !hasDuplicateEmail && !submitting;

  return (
    <section className="card">
      <h2>Step 2 — Members</h2>

      {existingMembers.length > 0 && (
        <div className="existing-members">
          <h3>Already booked in this room ({existingMembers.length})</h3>
          <ul>
            {existingMembers.map((m) => (
              <li key={m._id ?? m.email}>
                {m.name} <span className="muted">({m.email})</span>
              </li>
            ))}
          </ul>
          <p className="muted">
            You can add up to {memberCount} more member
            {memberCount === 1 ? "" : "s"}.
          </p>
        </div>
      )}

      <h3>
        Your member{memberCount === 1 ? "" : "s"} ({memberCount} slot
        {memberCount === 1 ? "" : "s"})
      </h3>

      {members.map((m, i) => (
        <fieldset
          key={i}
          className={`member-row ${isValidMember(m) ? "filled" : ""}`}
        >
          <legend>New member {i + 1}</legend>
          <label className="field">
            Name
            <input
              value={m.name}
              onChange={(e) => update(i, { name: e.target.value })}
              placeholder="Full name"
            />
          </label>
          <label className="field">
            Email
            <input
              type="email"
              value={m.email}
              onChange={(e) => update(i, { email: e.target.value })}
              placeholder="name@example.com"
            />
          </label>
        </fieldset>
      ))}

      {hasDuplicateEmail && (
        <p className="warn">⚠️ Duplicate email — each member must be unique.</p>
      )}
      {hasPartialRow && (
        <p className="warn">
          ⚠️ Some slots are half-filled. Complete or clear them.
        </p>
      )}
      {error && <p className="error">{error}</p>}

      <div className="actions">
        <button type="button" onClick={onBack} disabled={submitting}>
          ← Back
        </button>
        <button
          type="button"
          onClick={() => onSubmit(filledMembers)}
          disabled={!canSubmit}
        >
          {submitting
            ? "Saving…"
            : existingMembers.length > 0
            ? `Add ${filledCount} member${filledCount === 1 ? "" : "s"}`
            : `Book ${filledCount} member${filledCount === 1 ? "" : "s"}`}
        </button>
      </div>
    </section>
  );
};

export default Members;