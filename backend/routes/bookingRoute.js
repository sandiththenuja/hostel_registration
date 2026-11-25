import express from "express"
import {setBooking, getBooking, fillBooking} from '../controllers/bookingController.js'

const bookingRouter = express.Router()

bookingRouter.post("/", setBooking)
bookingRouter.get("/", getBooking)
bookingRouter.patch("/:id", fillBooking)

export default bookingRouter
