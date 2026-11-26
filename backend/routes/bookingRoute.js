import express from "express"
import {setBooking, getBooking, fillBooking, setMemberPaid} from '../controllers/bookingController.js'
import { protect } from "../middleware/authMiddleware.js"

const bookingRouter = express.Router()

bookingRouter.post("/", setBooking)
bookingRouter.patch("/:id", fillBooking)

bookingRouter.get("/", getBooking)
bookingRouter.patch("/:bookingId/members/:memberId/paid", protect, setMemberPaid)

export default bookingRouter
