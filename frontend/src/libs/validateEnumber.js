const ROOM_RE = /^[Ee]\/(\d{2})\/(\d{3})$/;

/**
 * Returns true if `value` matches E/XX/YYY with XX in 22–25 and YYY in 000–470.
 */
export function isValidEnumber(value) {
  if (typeof value !== "string") return false;
  const m = ROOM_RE.exec(value.trim());
  if (!m) return false;
  const xx = Number(m[1]);
  const yyy = Number(m[2]);
  return xx >= 22 && xx <= 25 && yyy >= 0 && yyy <= 470;
}

/**
 * Returns a human-readable error, or null if valid.
 * Use this for form feedback — it tells the user exactly what's wrong.
 */
export function validateEnumber(value) {
  if (!value || !value.trim()) return "Room number is required.";
  const m = ROOM_RE.exec(value.trim());
  if (!m) return "Format must be E/XX/YYY (e.g. E/23/047).";
  const xx = Number(m[1]);
  const yyy = Number(m[2]);
  if (xx < 22 || xx > 25) return "The XX part must be between 22 and 25.";
  if (yyy < 0 || yyy > 470) return "The YYY part must be between 000 and 470.";
  return null;
}