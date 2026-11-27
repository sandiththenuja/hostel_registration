const presence = new Map();
const TTL_MS = 30_000;

export function claimRoom(room, sessionId) {
  if (!room || !sessionId) return;
  presence.set(String(room), {
    sessionId: String(sessionId),
    expiresAt: Date.now() + TTL_MS,
  });
}

export function releaseRoom(room, sessionId) {
  const held = presence.get(String(room));
  if (held?.sessionId === String(sessionId)) {
    presence.delete(String(room));
  }
}

export function getAllPresence() {
  const now = Date.now();
  const result = {};
  for (const [room, held] of presence) {
    if (held.expiresAt >= now) result[room] = held;
    else presence.delete(room);
  }
  return result;
}

// Sweep expired claims every 10 s so abandoned rooms free up even if no one asks
setInterval(() => {
  const now = Date.now();
  for (const [room, held] of presence) {
    if (held.expiresAt < now) presence.delete(room);
  }
}, 10_000);
