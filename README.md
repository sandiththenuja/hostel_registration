# Hostel Room Booking & Occupancy Platform for E24

A real-time hostel room booking and occupancy management platform. Residents or students can browse floors, check live room availability, and reserve open slots without double-booking.

---

## What It Does

* **Floor & Room Selection:** Users pick a floor to view all rooms on that floor along with each room's fixed capacity (`MEMBER_BY_ROOM`), current filled count, and remaining open slots.
* **Live Occupancy Tracking:** Room cards update dynamically as slots are filled or freed, displaying status badges (`Free`, `X left`, or `Full · Locked`) and an occupancy progress bar.
* **Real-Time Presence Locking:** When another session is actively filling a room, that room is temporarily locked for other users (`Being filled…`) with an animated indicator to prevent concurrent booking conflicts.
* **Automatic Conflict Handling:** If a user's selected room becomes full or is locked by another session, the selection is automatically cleared so they can choose another available room.

* **Some sample enumbers are available in shared folder**

---

## Tech Stack

* **Frontend:** React, Tailwind CSS
* **Backend / Real-Time State:** Nodejs
* **Database:** MongoDB

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

**Backend**
```bash
cd backend
npm install
npm run dev
```
