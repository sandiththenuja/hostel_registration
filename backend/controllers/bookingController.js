import mongoose from "mongoose";
import { Booking } from "../models/Booking.js";
import { memberCountForRoom } from "../lib/helper.js";
import { normalizeMobile } from "../../frontend/src/libs/validateMobile.js";

import { isEligibleEnumber } from "../lib/eligibleEnumbers.js";

import { claimRoom, releaseRoom, getAllPresence } from "../lib/roomPresence.js";

const sseClients = new Set();

function broadcast(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of sseClients) {
    try { client.res.write(payload); }
    catch { sseClients.delete(client); }
  }
}

// @route - POST /api/booking
export const setBooking = async (req, res) => {
  try {
    const floor = String(req.body?.floor ?? "").trim();
    const room  = String(req.body?.room  ?? "").trim();
    const members = req.body?.members;

    if (!floor || !room) {
      return res.status(400).json({ message: "floor and room are required" });
    }
    if (!Array.isArray(members) || members.length === 0) {
      return res.status(400).json({ message: "at least one member is required" });
    }

    const memberCount = memberCountForRoom(room);
    if (!memberCount) return res.status(400).json({ message: `unknown room ${room}` });
    if (members.length > memberCount) {
      return res.status(400).json({ message: `room ${room} holds ${memberCount} people` });
    }

    const normalized = members.map((m) => {
      const mobile = normalizeMobile(m.mobile ?? "");
      return {
        name:    String(m.name ?? "").trim(),
        enumber: String(m.enumber ?? "").trim().toLowerCase(),
        mobile,
      };
    });

    if (normalized.some((m) => !m.name || !m.enumber || !m.mobile)) {
      return res.status(400).json({ message: "Each member needs name, enumber and a valid mobile" });
    }

    const ineligible = normalized
      .filter((m) => !isEligibleEnumber(m.enumber))
      .map((m) => m.enumber);
    if (ineligible.length > 0) {
      return res.status(400).json({
        message: "Some E-numbers are not eligible for registration",
        ineligible,
      });
    }

    const enumbers = normalized.map((m) => m.enumber);
    if (new Set(enumbers).size !== enumbers.length) {
      return res.status(400).json({ message: "Duplicate enumber in payload" });
    }

    // enumber uniqueness fast-path (the unique index on members.enumber is the real guard)
    const existing = await Booking.findOne({ "members.enumber": { $in: enumbers } })
      .select("members.enumber -_id")
      .lean();
    if (existing) {
      const taken = existing.members
        .map((m) => m.enumber)
        .filter((e) => enumbers.includes(e));
      return res.status(409).json({
        message: "Some members are already registered to another slot",
        taken,
      });
    }

    // If an open booking already exists for this room, tell the client to PATCH it
    const openForRoom = await Booking.findOne({
      room,
      $expr: { $lt: ["$filledCount", "$memberCount"] },
    }).select("_id filledCount memberCount").lean();

    if (openForRoom) {
      return res.status(409).json({
        message: "This room already has an open slot. Use PATCH to add members to it.",
        bookingId: openForRoom._id,
        spaceLeft: openForRoom.memberCount - openForRoom.filledCount,
      });
    }

    const booking = await Booking.create({
      floor,
      room,
      memberCount,
      members: normalized,
      filledCount: normalized.length,
    });

    try {
      const sessionId = req.headers["x-session-id"] || req.body?.sessionId;
      if (sessionId) {
        releaseRoom(String(room), sessionId);
        broadcast("presence-updated", getAllPresence());
      }
    } catch { /* non-fatal */ }

    // Also broadcast the new occupancy so other clients update their cards
    broadcast("room-updated", {
      room: booking.room,
      floor: booking.floor,
      filledCount: booking.filledCount,
      memberCount: booking.memberCount,
    });

    res.status(201).json({ message: "Registered successfully", booking });
  } catch (error) {
    if (error.code === 11000) {
      // members.enumber unique index violation
      return res.status(409).json({ message: "One or more enumbers already registered" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Invalid booking", error: error.message });
    }
    console.error("setBooking error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @route - PATCH /api/booking/:id
// @desc  - Append members to an existing booking; filledCount is recomputed
export const fillBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { members } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid booking id" });
    }
    if (!Array.isArray(members) || members.length === 0) {
      return res.status(400).json({ message: "members must be a non-empty array" });
    }

    const normalized = members.map((m) => {
      const mobile = normalizeMobile(m.mobile ?? "");
      return {
        name:    String(m.name ?? "").trim(),
        enumber: String(m.enumber ?? "").trim().toLowerCase(),
        mobile,
      };
    });

    if (normalized.some((m) => !m.name || !m.enumber || !m.mobile)) {
      return res.status(400).json({ message: "Each member needs name, enumber and a valid mobile" });
    }

    const enumbers = normalized.map((m) => m.enumber);
    if (new Set(enumbers).size !== enumbers.length) {
      return res.status(400).json({ message: "Duplicate enumber in payload" });
    }

    const existing = await Booking.findOne({ "members.enumber": { $in: enumbers } })
      .select("members.enumber -_id")
      .lean();
    if (existing) {
      const taken = existing.members
        .map((m) => m.enumber)
        .filter((e) => enumbers.includes(e));
      return res.status(409).json({
        message: "Some members are already registered to another slot",
        taken,
      });
    }

    // Atomic append: push members AND recompute filledCount in the same update.
    // The $expr guard uses memberCount - filledCount >= incoming.length.
    const booking = await Booking.findOneAndUpdate(
      {
        _id: id,
        $expr: {
          $lte: [
            { $add: ["$filledCount", normalized.length] },
            "$memberCount",
          ],
        },
      },
      {
        $push: { members: { $each: normalized } },
        $inc:  { filledCount: normalized.length },   // ← keep filledCount in sync
      },
      { returnDocument: "after", runValidators: true }
    );

    try {
      const sessionId = req.headers["x-session-id"] || req.body?.sessionId;
      if (sessionId) {
        releaseRoom(String(booking.room), sessionId);
        broadcast("presence-updated", getAllPresence());
      }
    } catch { /* non-fatal */ }

    if (!booking) {
      const exists = await Booking.findById(id).lean();
      if (!exists) return res.status(404).json({ message: "Slot not found" });

      const spaceLeft = exists.memberCount - exists.filledCount;
      return res.status(409).json({
        message: "Not enough space left in this room",
        spaceLeft,
        requested: normalized.length,
      });
    }

    res.json({
      message: "Members added",
      booking,
      summary: {
        memberCount: booking.memberCount,
        filledCount: booking.filledCount,
        spaceLeft: booking.memberCount - booking.filledCount,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "One or more enumbers already registered" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid booking", error: error.message });
    }
    console.error("fillBooking error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const PROJECTION = {
  floor: 1, room: 1, memberCount: 1, filledCount: 1, createdAt: 1,
  // "members._id": 1, "members.name": 1, "members.enumber": 1, "members.paid": 1,
};

// @route - GET /api/booking/stream
export const streamBookingUpdates = async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const keepAlive = setInterval(() => res.write(": keep-alive\n\n"), 25_000);
  const client = { res };
  sseClients.add(client);

  try {
    const bookings = await Booking.find({}, PROJECTION).lean();
    res.write(`event: snapshot\ndata: ${JSON.stringify(bookings)}\n\n`);
    res.write(`event: presence-updated\ndata: ${JSON.stringify(getAllPresence())}\n\n`);
  } catch (e) {
    console.error("SSE snapshot error:", e);
  }

  req.on("close", () => {
    clearInterval(keepAlive);
    sseClients.delete(client);
  });
};

// @route - POST /api/booking/:room/presence
// Body: { sessionId }
export const claimPresence = (req, res) => {
  console.log("[claimPresence] headers:", {
    "x-session-id": req.headers["x-session-id"],
    "X-Session-Id": req.headers["X-Session-Id"],
    allHeaders: Object.keys(req.headers),
  });
  
  const { room } = req.params;
  const sessionId = req.headers["x-session-id"] || req.body?.sessionId;
  if (!sessionId) {
    return res.status(400).json({ message: "X-Session-Id header is required" });
  }
  claimRoom(room, sessionId);
  broadcast("presence-updated", getAllPresence());
  res.json({ ok: true, presence: getAllPresence() });
};

// @route - DELETE /api/booking/:room/presence
// Body or query: { sessionId }
export const releasePresence = (req, res) => {
  const { room } = req.params;
  const sessionId = req.headers["x-session-id"] || req.body?.sessionId || req.query?.sessionId;
  if (!sessionId) {
    return res.status(400).json({ message: "X-Session-Id header is required" });
  }
  releaseRoom(room, sessionId);
  broadcast("presence-updated", getAllPresence());
  res.json({ ok: true, presence: getAllPresence() });
};

// @route - PATCH /api/booking/:bookingId/members/:memberId/paid
export const setMemberPaid = async (req, res) => {
  try {
    const { bookingId, memberId } = req.params;
    const { paid } = req.body;   // { paid: true | false }

    if (!mongoose.isValidObjectId(bookingId) || !mongoose.isValidObjectId(memberId)) {
      return res.status(400).json({ message: "Invalid booking or member id" });
    }
    if (typeof paid !== "boolean") {
      return res.status(400).json({ message: "paid must be true or false" });
    }

    // Atomic: update the specific subdocument inside the members array
    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, "members._id": memberId },
      {
        $set: {
          "members.$.paid": paid,
          "members.$.paidAt": paid ? new Date() : null,
        },
      },
      { returnDocument: "after", runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking or member not found" });
    }

    const member = booking.members.id(memberId);
    res.json({ message: "Paid status updated", booking, member });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Invalid booking", error: error.message });
    }
    console.error("setMemberPaid error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @route - GET /api/booking
export const getBooking = async (_req, res) => {
  try {
    const bookings = await Booking.find(
      {},
      { floor: 1, room: 1, memberCount: 1, filledCount: 1, members: 1, createdAt: 1,
        // "members._id": 1,
        // "members.name": 1,
        // "members.enumber": 1,
        // "members.paid": 1,
        // "members.paidAt": 1,
       }
    )
      .sort({ createdAt: 1 })
      .lean();

    // Add a derived spaceLeft for the client — no schema change, just a response field
    const withSpace = bookings.map((b) => ({
      ...b,
      spaceLeft: b.memberCount - b.filledCount,
    }));

    res.json({ bookings: withSpace, total: withSpace.length });
  } catch (error) {
    console.error("getBooking error:", error);
    res.status(500).json({ message: "Server error" });
  }
};