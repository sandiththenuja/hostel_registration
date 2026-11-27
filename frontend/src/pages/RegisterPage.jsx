import { useState, useEffect, useMemo } from "react";
import axiosInstance from "../libs/axiosInstance";
import { API_PATHS, BASE_URL } from "../libs/apiPaths";
import StepIndicator from "../components/StepIndicator";
import Location, { memberCountForRoom } from "../components/Location";
import Members from "../components/Members";
import { isValidEnumber } from "../libs/validateEnumber";
import { isValidMobile, normalizeMobile } from "../libs/validateMobile";
import { useNavigate } from "react-router-dom";

import InstructionModal from "../modals/InstructionModal";

import { useBookingPresence } from "../hooks/useBookingPresence";
import { useRef } from "react";

const initialLocation = { floor: "", room: "" };

const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const [location, setLocation] = useState(initialLocation);
  const [members, setMembers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [listKey, setListKey] = useState(0);

  const [bookings, setBookings] = useState([]);
  const [occupancyLoading, setOccupancyLoading] = useState(true);
  const [showInstructions, setShowInstructions] = useState(false);

  const { presence, sessionId, claimRoomPresence, releaseRoomPresence } =
    useBookingPresence();

  const claimedRoomRef = useRef(null);

  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false;
    setOccupancyLoading(true);
    axiosInstance
      .get(API_PATHS.BOOKING.GET_BOOKING)
      .then(({ data }) => { if (!cancelled) setBookings(data.bookings ?? []); })
      .catch(() => { if (!cancelled) setBookings([]); })
      .finally(() => { if (!cancelled) setOccupancyLoading(false); });
    return () => { cancelled = true; };
  }, [listKey]);


  // Claim the room whenever it changes; release the PREVIOUS room.
  // This effect is NOT tied to `step`, so it survives Step 1 → Step 2.
  useEffect(() => {
    const room = location.room;
    if (!room) {
      // Room deselected (e.g. floor changed) → release any existing claim
      if (claimedRoomRef.current) {
        releaseRoomPresence(claimedRoomRef.current);
        claimedRoomRef.current = null;
      }
      return;
    }
    if (claimedRoomRef.current === room) return;   // already claimed

    // Release the old room if we're switching
    if (claimedRoomRef.current) {
      releaseRoomPresence(claimedRoomRef.current);
    }

    claimRoomPresence(room);
    claimedRoomRef.current = room;

    // Heartbeat — keep the claim alive while the user fills out the form
    const heartbeat = setInterval(() => claimRoomPresence(room), 20_000);

    return () => {
      clearInterval(heartbeat);
      // NOTE: DO NOT release here — the cleanup runs whenever `location.room` changes,
      // but ALSO on unmount. We only want to release on explicit change or submit.
      // The cleanup below only clears the interval; the next effect run releases
      // the previous room via `claimedRoomRef`.
    };
  }, [location.room, claimRoomPresence, releaseRoomPresence]);

  // Release claim on page unload / route leave (belt and suspenders)
  useEffect(() => {
    const release = () => {
      if (claimedRoomRef.current) {
        // sendBeacon is more reliable than axios on unload
        const url = `${BASE_URL || "http://127.0.0.1:5000"}/api/booking/${claimedRoomRef.current}/presence`;
        const blob = new Blob([JSON.stringify({})], { type: "application/json" });
        navigator.sendBeacon?.(url, blob);
        claimedRoomRef.current = null;
      }
    };
    window.addEventListener("beforeunload", release);
    return () => {
      window.removeEventListener("beforeunload", release);
      release();
    };
  }, []);

  const roomOccupancy = useMemo(() => {
    const map = {};
    for (const b of bookings) {
      const memberCount = b.memberCount ?? memberCountForRoom(b.room);
      const filled =
        b.filledCount ?? (Array.isArray(b.members) ? b.members.length : 0);
      map[String(b.room)] = {
        filled,
        memberCount,
        spaceLeft: b.spaceLeft ?? memberCount - filled,
        bookingId: b._id,
      };
    }
    return map;
  }, [bookings]);

  const openBooking = useMemo(() => {
    if (!location.room) return null;
    return (
      bookings.find((b) => {
        const sameRoom = String(b.room) === String(location.room);
        if (!sameRoom) return false;
        const cap = b.memberCount ?? memberCountForRoom(b.room);
        const filled =
          b.filledCount ?? (Array.isArray(b.members) ? b.members.length : 0);
        return filled < cap;
      }) ?? null
    );
  }, [bookings, location.room]);

  const capacity = memberCountForRoom(location.room);
  const alreadyFilled = openBooking?.filledCount ?? 0;
  const openCapacity = openBooking?.memberCount ?? capacity;
  const spaceLeft = openBooking ? openCapacity - alreadyFilled : capacity;

  const reset = () => {
    setStep(1);
    setLocation(initialLocation);
    setMembers([]);
    setError(null);
  };

  const goToStep2 = () => {
    setMembers(Array.from({ length: spaceLeft }, () => ({ name: "", enumber: "", mobile: "" })));
    setStep(2);
  };

  const handleSubmit = async (filledMembers) => {
  const source = Array.isArray(filledMembers) ? filledMembers : members;
  const valid = source.filter(
    (m) => m.name?.trim() && isValidEnumber(m?.enumber) && isValidMobile(m?.mobile)
  );

  if (valid.length === 0) {
    setError("Fill in at least one member.");
    return;
  }

  setSubmitting(true);
  setError(null);
  try {
    const memberPayload = valid.map((m) => ({
      name: m.name.trim(),
      enumber: m.enumber.trim().toLowerCase(),
      mobile: normalizeMobile(m.mobile),
    }));

    let message;   // ← DECLARE it here, one declaration

    if (openBooking) {
      await axiosInstance.patch(
        `${API_PATHS.BOOKING.FILL_BOOKING}/${openBooking._id}`,
        { members: memberPayload }
      );
      message = `Added ${valid.length} member${valid.length === 1 ? "" : "s"} to Room ${location.room}.`;
    } else {
      await axiosInstance.post(API_PATHS.BOOKING.SET_BOOKING, {
        floor: location.floor,
        room: location.room,
        members: memberPayload,
      });
      message = `Registered ${valid.length} of ${capacity} slot${capacity === 1 ? "" : "s"} in ${location.floor}, Room ${location.room}.`;
    }

    reset();
    setListKey((k) => k + 1);
    navigate("/view", { state: { flash: message, type: "success" } });
  } catch (e) {
    const serverMessage =
      e.response?.data?.message || e.response?.data?.error || e.message;
    setError(serverMessage || "Booking failed");
    console.error("Booking error payload:", e.response?.data);
  } finally {
    setSubmitting(false);
  }
};

  return (
    <>
    <div className="max-w-4xl mx-auto px-4 py-10 md:py-14">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Hostel <span className="text-brand-600">Registration</span>
          </h1>
          <p className="mt-2 text-slate-500 max-w-lg mx-auto">
            Reserve a room in two quick steps. Partially filled rooms can be topped up by the next member.
          </p>
        </header>

        <div className="flex justify-center mb-4 gap-3">
          <button
            type="button"
            onClick={() => setShowInstructions(true)}
            className="font-semibold bg-slate-50 text-blue-500 border shadow-md p-3 rounded-lg"
          >
            How registration works
          </button>

          <button
              type="button"
              onClick={() => navigate('/view')}
              className="font-semibold bg-blue-500 text-slate-50 border shadow-md p-3 rounded-lg"
              >
              View Registrations
          </button>
        </div>

        <div className="bg-red-500 opacity-70 p-2 mb-5 border rounded-xl border-red-700 shadow-md text-center text-white">
          <p>Note : The registered slots can not be changed later!</p>
        </div>

        {/* Step indicator */}
        <div className="flex justify-center">
          <StepIndicator current={step} steps={["Floor & Room", "Members"]} />
        </div>

        {/* Wizard */}
        <div className="space-y-6">
          {step === 1 && (
            <Location
              value={location}
              onChange={setLocation}
              onNext={goToStep2}
              roomOccupancy={roomOccupancy}
              loading={occupancyLoading}
              spaceLeft={spaceLeft}
              presence={presence}
              sessionId={sessionId}
            />
          )}

          {step === 2 && (
            <Members
              memberCount={spaceLeft}
              existingMembers={openBooking?.members ?? []}
              members={members}
              onChange={setMembers}
              onBack={() => setStep(1)}
              onSubmit={handleSubmit}
              submitting={submitting}
              error={error}
            />
          )}

        </div>

        <footer className="text-center mt-10 text-sm text-slate-400">
          Made by 24 Batch <br />
          &copy; Copyright 2026 <span className="text-violet-500 font-bold">PeraCom</span>
        </footer>
      </div>

      <InstructionModal
        open={showInstructions}
        onClose={() => setShowInstructions(false)}
      />
    </>
  )
}

export default RegisterPage