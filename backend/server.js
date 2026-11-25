import express from "express"
import cors from "cors"
import dotenv from "dotenv"
dotenv.config()

import connectDB from "./lib/db.js"
import bookingRouter from "./routes/bookingRoute.js"
import reportRouter from "./routes/reportRoute.js"

const app = express()

app.use(express.json({limit: "4mb"}))
app.use(cors())

await connectDB()

app.use("/api/booking", bookingRouter)
app.use("/api/reports", reportRouter)

app.get("/", (req, res) => {
    console.log("root diractory");
    res.send("Server is live")
})

app.use((req, res) => {
  res.status(404).json({ message: "Not found", path: req.originalUrl });
});

const startServer = async () => {
  const PORT = process.env.PORT || 5000;
  const server = app.listen(PORT, () => {
    console.log(`Server on http://localhost:${PORT}`);
  });

};

startServer();
// if(process.env.NODE_ENV !== "production"){
//     startServer();
// }
// await import('./services/reminderTask.js');

// export server for vercel
// export default server

