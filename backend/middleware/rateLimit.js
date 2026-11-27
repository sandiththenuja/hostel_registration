import rateLimit from "express-rate-limit";

export const presenceLimiter = rateLimit({
  windowMs: 60_000,           // 1 minute
  max: 60,                    // 60 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests" },
});
