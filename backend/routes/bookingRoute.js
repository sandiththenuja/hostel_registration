import express from "express"
import {setBooking, getBooking, fillBooking, setMemberPaid, claimPresence, releasePresence, streamBookingUpdates} from '../controllers/bookingController.js'
import { protect } from "../middleware/authMiddleware.js"
import { presenceLimiter } from "../middleware/rateLimit.js"

const bookingRouter = express.Router()

bookingRouter.get("/stream", streamBookingUpdates)
bookingRouter.post("/:room/presence", presenceLimiter, claimPresence)
bookingRouter.delete("/:room/presence", presenceLimiter, releasePresence)

bookingRouter.post("/", setBooking)
bookingRouter.patch("/:id", fillBooking)

bookingRouter.get("/", getBooking)
bookingRouter.patch("/:bookingId/members/:memberId/paid", protect, setMemberPaid)

export default bookingRouter
