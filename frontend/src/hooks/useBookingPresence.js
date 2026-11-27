import { useCallback, useEffect, useRef, useState } from "react";
import axiosInstance from "../libs/axiosInstance";
import { API_PATHS } from "../libs/apiPaths";
import { BASE_URL } from "../libs/apiPaths";
import { getSessionId } from "../libs/sessionId";

export function useBookingPresence() {
  const sessionId = useRef(getSessionId()).current;
  const [presence, setPresence] = useState({});

  // Subscribe to SSE — public endpoint, no auth token needed
  useEffect(() => {
    const base = BASE_URL || "http://127.0.0.1:5000";
    const es = new EventSource(`${base}/api/booking/stream`);

    es.addEventListener("presence-updated", (e) => {
      setPresence(JSON.parse(e.data));
    });

    es.onerror = () => {
      // EventSource auto-reconnects. Log for debugging.
      console.warn("SSE disconnected — EventSource will retry");
    };

    return () => es.close();
  }, []);

  const claimRoomPresence = useCallback(
    (room) => {
      axiosInstance
        .post(`${API_PATHS.BOOKING.SET_BOOKING}/${room}/presence`, undefined, {
          headers: { "X-Session-Id": sessionId },
        })
        .catch(() => {});
    },
    [sessionId]
  );

  const releaseRoomPresence = useCallback(
    (room) => {
      axiosInstance
        .delete(`${API_PATHS.BOOKING.SET_BOOKING}/${room}/presence`, {
          headers: { "X-Session-Id": sessionId },
        })
        .catch(() => {});
    },
    [sessionId]
  );

  return {
    presence,
    sessionId,
    claimRoomPresence,
    releaseRoomPresence,
  };
}
