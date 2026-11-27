import axios from "axios"
import { BASE_URL } from "./apiPaths"

import { getSessionId } from "./sessionId";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json"
  }
})

axiosInstance.defaults.headers.common["X-Session-Id"] = getSessionId();

export default axiosInstance

// export async function createBooking(payload) {
//   const res = await fetch(BASE, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//   });
//   const data = await res.json().catch(() => ({}));
//   if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
//   return data; // { message, booking }
// }

export async function fetchBookings() {
  const res = await fetch(BASE); // no page/limit → "load all" (Option B backend)
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Failed to load bookings");
  return data; // { bookings, total, pagination: null }
}