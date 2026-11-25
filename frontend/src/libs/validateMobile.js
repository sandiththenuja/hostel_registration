// libs/validateMobile.js

export function normalizeMobile(input) {
  if (typeof input !== "string" && typeof input !== "number") return null;

  const raw = String(input).trim();
  if (!raw) return null;

  // Strip spaces, dashes, parentheses, dots
  const cleaned = raw.replace(/[\s\-().]/g, "");

  // Already canonical: +94XXXXXXXXX (9 digits after +94)
  if (/^\+94\d{9}$/.test(cleaned)) return cleaned;

  // Strip a leading + if present
  let digits = cleaned.replace(/^\+/, "");

  // +94XXXXXXXXX → 94 + 9 digits = 11 digits after stripping +
  if (digits.length === 11 && digits.startsWith("94")) {
    digits = digits.slice(2);            // 94772334545 → 772334545
  }
  // 0XXXXXXXXX → 10 digits after stripping 0
  else if (digits.length === 10 && digits.startsWith("0")) {
    digits = digits.slice(1);            // 0772334545 → 772334545
  }
  // Bare 9-digit mobile
  else if (digits.length !== 9) {
    return null;
  }

  // Sri Lankan mobile: 9 digits starting with 7, second digit 0–8
  if (!/^7[0-8]\d{7}$/.test(digits)) return null;

  return `+94${digits}`;                  // → +94772334545
}

export function isValidMobile(input) {
  return normalizeMobile(input) !== null;
}

export function validateMobile(input) {
  if (!input || !String(input).trim()) return "Mobile number is required.";
  if (!isValidMobile(input)) {
    return "Enter a valid Sri Lankan mobile (e.g. +94 77 233 4545).";
  }
  return null;
}
