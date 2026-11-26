import { isValidEnumber, isEligibleEnumber } from "../libs/validateEnumber";
import { isValidMobile } from "../libs/validateMobile";
import { useNavigate } from "react-router-dom";

const isValidMember = (m) =>
  Boolean(m.name?.trim()) && isValidEnumber(m.enumber) && isValidMobile(m.mobile);

const Members = ({
  memberCount,
  existingMembers = [],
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

  const navigate = useNavigate()

  // A row is partial if it has ANY content but isn't fully valid
  const hasPartialRow = members.some((m) => {
    const nameFilled = Boolean(m.name?.trim());
    const enumberFilled = Boolean(m.enumber?.trim());
    const mobileFilled = Boolean(m.mobile?.trim())
    if (!nameFilled && !enumberFilled && !mobileFilled) return false;
    return !isValidMember(m);
  });

  // Duplicate enumbers only among fully-valid rows
  const enumbers = filledMembers.map((m) =>
    m.enumber.trim().toLowerCase()
  );
  const hasDuplicateEnumber = new Set(enumbers).size !== enumbers.length;

  const canSubmit =
    filledCount >= 1 &&
    !hasPartialRow &&
    !hasDuplicateEnumber &&
    !submitting;

  return (
    <section className="card animate-fade-slide">
      <header className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Step 2 · Members</h2>
        <p className="text-slate-500 text-sm mt-1">
          Fill {memberCount} new slot{memberCount === 1 ? "" : "s"}. <br />
          <span className="text-red-500 text-md font-semibold">If you haven't enough members to fill up your room, fill with only the members you have. Check the details you entered and make sure they are correct before submitting.</span>
        </p>
      </header>

      <div className="space-y-2 m-4">
        {hasDuplicateEnumber && (
          <p className="rounded-lg bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 text-sm animate-pop-in">
            Duplicate E numbers - each member must be unique.
          </p>
        )}
        {hasPartialRow && (
          <p className="rounded-lg bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2.5 text-sm animate-pop-in">
            Some slots are half-filled. Complete or clear them.
          </p>
        )}
        {error && (
          <p className="rounded-lg bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 text-sm animate-pop-in">
            {error}
          </p>
        )}
      </div>

      {existingMembers.length > 0 && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h3 className="text-sm font-bold text-amber-900 uppercase tracking-wide">
            Already booked in this room · {existingMembers.length}
          </h3>
          <ul className="mt-3 grid sm:grid-cols-2 gap-2">
            {existingMembers.map((m) => (
              <li
                key={m._id ?? m.enumber}
                className="flex items-center gap-3 rounded-lg bg-white/70 px-3 py-2 text-sm text-amber-900"
              >
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-200 text-amber-800 text-xs font-bold">
                  {m.name?.[0]?.toUpperCase() ?? "?"}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold truncate">{m.name}</p>
                  <p className="text-xs text-amber-800/70 truncate">
                    {m.enumber}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-4">
        {members.map((m, i) => {
          const filled = isValidMember(m);
          return (
            <fieldset
              key={i}
              className={[
                "rounded-xl border-2 p-4 transition-all",
                filled
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-slate-200 bg-white hover:border-slate-300",
              ].join(" ")}
            >
              <legend className="px-2 text-sm font-bold text-slate-700 flex items-center gap-2">
                <span
                  className={[
                    "inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold",
                    filled
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-200 text-slate-600",
                  ].join(" ")}
                >
                  {filled ? "✓" : i + 1}
                </span>
                Slot {i + 1}
              </legend>

              <div className="grid sm:grid-cols-2 gap-3 mt-3">
                <label>
                  <span className="label">Name</span>
                  <input
                    className="input"
                    value={m.name}
                    onChange={(e) => update(i, { name: e.target.value })}
                    placeholder="John Doe"
                  />
                </label>
                <label>
                  <span className="label">E Number</span>
                  <input
                    type="text"
                    className="input"
                    value={m.enumber}
                    onChange={(e) => update(i, { enumber: e.target.value })}
                    placeholder="E/XX/YYY"
                  />
                  {/* Inline feedback for this specific row */}
                  {typeof m.enumber === "string" && m.enumber?.trim() && !isValidEnumber(m.enumber) && (
                    <p className="mt-1 text-xs text-rose-600">
                      Must match E/XX/YYY with XX 22–25 and YYY 000–470.
                    </p>
                  )}
                  {m.enumber?.trim() && isValidEnumber(m.enumber) && !isEligibleEnumber(m.enumber) && (
                    <p className="mt-1 text-xs text-rose-600">
                      The E-number is not in the eligible list.
                    </p>
                  )}
                </label>
                <label>
                  <span className="label">Mobile Number</span>
                  <input 
                    type="tel"
                    className="input"
                    value={m.mobile ?? ""}
                    onChange={(e) => update(i, { mobile: e.target.value })}
                    placeholder="+94 XXXXXXXXX" />
                    {typeof m.mobile === "string" && m.mobile.trim() && !isValidMobile(m.mobile) && (
                    <p className="mt-1 text-xs text-rose-600">
                      Enter a valid mobile (e.g. +94 771234567).
                    </p>
                  )}
                </label>
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="flex justify-between items-center mt-6">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="btn-ghost"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={() => onSubmit(filledMembers)}
          disabled={!canSubmit}
          className="btn-primary"
        >
          {submitting ? (
            <>
              <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Saving…
            </>
          ) : existingMembers.length > 0 ? (
            `Add ${filledCount} member${filledCount === 1 ? "" : "s"}`
          ) : (
            `Book ${filledCount} member${filledCount === 1 ? "" : "s"}`
          )}
        </button>
      </div>
    </section>
  );
};

export default Members;