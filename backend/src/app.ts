import express from "express";
import cors from "cors";
import helmet from "helmet";
import { authRouter } from "./modules/auth/auth.routes";
import { eventsRouter } from "./modules/events/events.routes";
import { bookingsRouter } from "./modules/bookings/bookings.routes";
import { errorHandler } from "./middleware/errorHandler";

export const app = express();

// In production CORS_ORIGIN lists the allowed frontend URLs (comma-separated).
// When it is unset (local development), any origin is allowed.
const allowedOrigins = process.env.CORS_ORIGIN?.split(",").map((origin) => origin.trim());

app.use(helmet());
app.use(cors({ origin: allowedOrigins ?? true }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/events", eventsRouter);
app.use("/api/bookings", bookingsRouter);

app.use(errorHandler); // must stay last