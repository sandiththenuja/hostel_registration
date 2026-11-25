import { useState, useEffect, useMemo } from "react";
import axiosInstance from "./libs/axiosInstance";
import { API_PATHS } from "./libs/apiPaths";
import StepIndicator from "./components/StepIndicator";
import Location, { memberCountForRoom } from "./components/Location";
import Members from "./components/Members";
import BookingList from "./components/BookingList";

const initialLocation = { floor: "", room: "" };

function App() {
  const [step, setStep] = useState(1);
  const [location, setLocation] = useState(initialLocation);
  const [members, setMembers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [listKey, setListKey] = useState(0);

  const [bookings, setBookings] = useState([]);
  const [occupancyLoading, setOccupancyLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setOccupancyLoading(true);
    axiosInstance
      .get(API_PATHS.BOOKING.GET_BOOKING)
      .then(({ data }) => {
        if (!cancelled) setBookings(data.bookings ?? []);
      })
      .catch(() => {
        if (!cancelled) setBookings([]);
      })
      .finally(() => {
        if (!cancelled) setOccupancyLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [listKey]);

  // room (string key) -> { filled, memberCount, spaceLeft, bookingId }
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

  // The booking that still has space for the selected room.
  // String() on both sides fixes the number-vs-string mismatch.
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

  // Debug: see exactly what the find sees
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.log("[occupancy]", {
      selectedRoom: location.room,
      bookings: bookings.map((b) => ({
        _id: b._id,
        room: b.room,
        roomType: typeof b.room,
        memberCount: b.memberCount,
        filledCount: b.filledCount,
        membersLen: b.members?.length,
      })),
      openBooking,
      spaceLeft,
    });
  }

  const reset = () => {
    setStep(1);
    setLocation(initialLocation);
    setMembers([]);
    setError(null);
  };

  const goToStep2 = () => {
    setMembers(
      Array.from({ length: spaceLeft }, () => ({ name: "", email: "" }))
    );
    setStep(2);
  };

  const handleSubmit = async (filledMembers) => {
    const source = Array.isArray(filledMembers) ? filledMembers : members;
    const valid = source.filter((m) => m.name?.trim() && m.email?.trim());

    if (valid.length === 0) {
      setError("Fill in at least one member.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const memberPayload = valid.map((m) => ({
        name: m.name.trim(),
        email: m.email.trim().toLowerCase(),
      }));

      if (openBooking) {
        await axiosInstance.patch(
          `${API_PATHS.BOOKING.FILL_BOOKING}/${openBooking._id}`,
          { members: memberPayload }
        );
        setSuccess(`Added ${valid.length} member(s) to room ${location.room}.`);
      } else {
        await axiosInstance.post(API_PATHS.BOOKING.SET_BOOKING, {
          floor: location.floor,
          room: location.room,
          members: memberPayload,
        });
        setSuccess(
          `Booked ${valid.length} of ${capacity} slot(s) in ${location.floor} / Room ${location.room}.`
        );
      }

      reset();
      setListKey((k) => k + 1);
      setTimeout(() => setSuccess(null), 5000);
    } catch (e) {
      const serverMessage =
        e.response?.data?.message ||
        e.response?.data?.error ||
        e.message;
      setError(serverMessage || "Booking failed");
      console.error("Booking error payload:", e.response?.data);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container">
      <h1>Hostel Booking</h1>
      <p className="muted">
        Pick a location, then fill the member slots. Partially filled rooms can
        be topped up by the next guest.
      </p>

      <StepIndicator current={step} steps={["Location", "Members"]} />
      {success && <p className="success">{success}</p>}

      {step === 1 && (
        <Location
          value={location}
          onChange={setLocation}
          onNext={goToStep2}
          roomOccupancy={roomOccupancy}
          loading={occupancyLoading}
          spaceLeft={spaceLeft}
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

      <BookingList reloadKey={listKey} />
    </main>
  );
}

export default App;