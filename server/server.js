import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";
import locationRoutes from "./routes/locationRoutes.js";
import userFeatureRoutes from "./routes/userFeatureRoutes.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

const app = express();
const PORT = process.env.PORT || 5000;
const serverDir = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(serverDir, "uploads");
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set and contain at least 32 characters.");
}
if (!mongoUri) throw new Error("Set MONGO_URI or MONGODB_URI in server/.env.");

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const allowedOrigins = new Set([
  process.env.CLIENT_URL,
  "https://found-it-gamma.vercel.app",
  "http://localhost:5173"
].filter(Boolean));

app.use((req, res, next) => {
  if (req.path.startsWith("/api/auth")) {
    console.log(`[AUTH REQUEST] ${req.method} ${req.path} | Origin: ${req.headers.origin || "none"}`);
  }
  next();
});

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    console.warn(`[CORS BLOCKED] Origin not allowed: ${origin}`);
    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true
}));
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());
app.use("/uploads", express.static(uploadDir, { maxAge: "7d", immutable: true }));

const locationLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many location searches. Please wait a moment." }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts. Try again later." }
});

app.get("/api/health", (req, res) => res.json({ success: true, message: "FindIt API is running." }));
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/locations", locationLimiter, locationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userFeatureRoutes);
app.use(notFound);
app.use(errorHandler);

await connectDB();
app.listen(PORT, () => console.log(`FindIt API listening on http://localhost:${PORT}`));
