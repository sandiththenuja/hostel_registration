// libs/emailTemplates.js

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

/** Sent to the person who just booked a slot. */
export function newMemberTemplate({ name, enumber, room, floor, roster }) {
  const rosterRows = roster
    .map(
      (m) => `
        <tr>
          <td style="padding:6px 10px;border-bottom:1px solid #eee">${escapeHtml(m.name)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #eee;font-family:monospace">${escapeHtml(m.enumber)}</td>
        </tr>`
    )
    .join("");

  return {
    subject: `✅ Booking confirmed — Room ${room} (${floor})`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111">
        <h2 style="margin:0 0 8px">Booking confirmed</h2>
        <p>Hi <strong>${escapeHtml(name)}</strong>,</p>
        <p>You have been registered in <strong>Room ${escapeHtml(room)}</strong> on <strong>${escapeHtml(floor)}</strong>.</p>
        <p>Your E-number: <code style="background:#f3f4f6;padding:2px 6px;border-radius:4px">${escapeHtml(enumber)}</code></p>

        <h3 style="margin:24px 0 8px;font-size:16px">Current room roster (${roster.length})</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <thead>
            <tr>
              <th style="text-align:left;padding:6px 10px;border-bottom:2px solid #ddd">Name</th>
              <th style="text-align:left;padding:6px 10px;border-bottom:2px solid #ddd">E-number</th>
            </tr>
          </thead>
          <tbody>${rosterRows}</tbody>
        </table>

        <p style="margin-top:24px;color:#6b7280;font-size:13px">
          If you believe this is an error, reply to this email.
        </p>
      </div>
    `,
    text: `Booking confirmed for ${name} (${enumber}) in Room ${room}, ${floor}.\n\nRoster:\n${roster.map((m) => `- ${m.name} (${m.enumber})`).join("\n")}`,
  };
}

/** Sent to everyone in the room when the roster changes (a slot was added). */
export function rosterUpdateTemplate({ room, floor, roster, addedMembers }) {
  const rosterRows = roster
    .map(
      (m) => `
        <tr>
          <td style="padding:6px 10px;border-bottom:1px solid #eee">${escapeHtml(m.name)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #eee;font-family:monospace">${escapeHtml(m.enumber)}</td>
        </tr>`
    )
    .join("");

  const added = addedMembers
    .map((m) => `- ${m.name} (${m.enumber})`)
    .join("\n");

  return {
    subject: `👥 Room ${room} roster updated — ${addedMembers.length} new member(s)`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111">
        <h2 style="margin:0 0 8px">Room ${escapeHtml(room)} — roster updated</h2>
        <p>${addedMembers.length} new member(s) just joined <strong>Room ${escapeHtml(room)}</strong> on <strong>${escapeHtml(floor)}</strong>:</p>
        <ul style="background:#f8faff;padding:12px 28px;border-radius:8px">
          ${addedMembers.map((m) => `<li><strong>${escapeHtml(m.name)}</strong> — <code>${escapeHtml(m.enumber)}</code></li>`).join("")}
        </ul>

        <h3 style="margin:24px 0 8px;font-size:16px">Full room roster (${roster.length})</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <thead>
            <tr>
              <th style="text-align:left;padding:6px 10px;border-bottom:2px solid #ddd">Name</th>
              <th style="text-align:left;padding:6px 10px;border-bottom:2px solid #ddd">E-number</th>
            </tr>
          </thead>
          <tbody>${rosterRows}</tbody>
        </table>
      </div>
    `,
    text: `Room ${room} roster updated. Added:\n${added}\n\nFull roster:\n${roster.map((m) => `- ${m.name} (${m.enumber})`).join("\n")}`,
  };
}
