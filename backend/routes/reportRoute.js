import express from 'express'
import { exportReport } from '../controllers/reportController.js'

const reportRouter = express.Router()

reportRouter.get("/registration", exportReport)

export default reportRouter
