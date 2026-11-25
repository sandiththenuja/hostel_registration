import { useState, useEffect, useMemo } from "react";
import axiosInstance from "../libs/axiosInstance";
import { API_PATHS } from "../libs/apiPaths";
import StepIndicator from "../components/StepIndicator";
import Location, { memberCountForRoom } from "../components/Location";
import Members from "../components/Members";
import { isValidEnumber } from "../libs/validateEnumber";
import { useNavigate } from "react-router-dom";

const initialLocation = { floor: "", room: "" };

const RegisterPage = () => {
    const [step, setStep] = useState(1);
    const [location, setLocation] = useState(initialLocation);
    const [members, setMembers] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [listKey, setListKey] = useState(0);

    const [bookings, setBookings] = useState([]);
    const [occupancyLoading, setOccupancyLoading] = useState(true);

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
    setMembers(Array.from({ length: spaceLeft }, () => ({ name: "", enumber: "" })));
    setStep(2);
  };

  const handleSubmit = async (filledMembers) => {
    const source = Array.isArray(filledMembers) ? filledMembers : members;
    const valid = source.filter((m) => m.name?.trim() && isValidEnumber(m?.enumber));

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
          `Booked ${valid.length} of ${capacity} slot(s) in ${location.floor} · Room ${location.room}.`
        );
      }

      reset();
      setListKey((k) => k + 1);
      setTimeout(() => setSuccess(null), 5000);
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

        <div className="bg-red-500 opacity-70 p-5 mb-5 border rounded-xl border-red-700 text-center text-white">
          <p>Note : The registered spaces can not be changed later!</p>
        </div>

        {/* Step indicator */}
        <div className="flex justify-center">
          <StepIndicator current={step} steps={["Location", "Members"]} />
        </div>

        {/* Success toast */}
        {success && (
          <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-3 animate-pop-in shadow-sm">
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500 text-white text-xs">✓</span>
              {success}
            </span>
          </div>
        )}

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

        <button
            type="button"
            onClick={() => navigate('/view')}
            className="w-full text-center bg-blue-500 p-4 mt-4 rounded-xl text-white"
            >
            View Registrations
        </button>

        <footer className="text-center mt-10 text-xs text-slate-400">
          Built with React · Tailwind CSS · Express · MongoDB
        </footer>
      </div>
    </>
  )
}

export default RegisterPage