import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import connectDB from "./lib/db.js";
import authRouter from "./routes/authRoute.js";
import bookingRouter from "./routes/bookingRoute.js";
import reportRouter from "./routes/reportRoute.js";

const app = express();

const corsOptions = {
  origin: [
    "https://pera-hostel-eng.vercel.app",
    "http://localhost:5173",
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Session-Id"],
  credentials: true,
};

// Apply CORS first — this automatically handles OPTIONS preflight requests too
app.use(cors(corsOptions));

app.use(express.json({ limit: "4mb" }));

// Connect DB inside middleware after CORS headers are attached
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Database connection error:", err);
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/reports", reportRouter);

app.get("/", (req, res) => {
  res.send("Server is live");
});

app.use((req, res) => {
  res.status(404).json({ message: "Not found", path: req.originalUrl });
});

if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server on http://localhost:${PORT}`);
  });
}

export default app;

