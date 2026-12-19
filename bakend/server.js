import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import multer from "multer";
import { connectDB } from "./config/db.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import { stripeWebhook } from "./controllers/orderController.js";

// Validate critical secrets at startup
const requiredEnv = ["MONGODB_URL", "JWT_SECRET", "STRIPE_SECRET_KEY"];
for (const key of requiredEnv) {
    if (!process.env[key]) {
        console.error(`Missing required environment variable: ${key}`);
        process.exit(1);
    }
}

// app config
const app = express();
const port = Number(process.env.PORT) || 4000;

app.disable("x-powered-by");
// security headers (allow cross-origin image loading for frontend)
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    })
);

// cors allowlist
const defaultOrigins = [
    process.env.FRONTEND_URL || "https://food-del-dve2.onrender.com",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
];
const envOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
const allowedOrigins = new Set([...defaultOrigins, ...envOrigins]);

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests with no Origin header (curl, server-to-server, mobile apps)
            if (!origin || allowedOrigins.has(origin)) {
                return callback(null, true);
            }
            return callback(new Error("CORS origin not allowed"));
        },
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization", "token"],
    })
);

// body parsing with size limit
app.post(
    "/api/order/webhook",
    express.raw({ type: "application/json", limit: "100kb" }),
    stripeWebhook
);
app.use(express.json({ limit: "100kb" }));

// sanitize MongoDB operator keys and prototype pollution keys in req.body
const sanitizeValue = (value) => {
    if (Array.isArray(value)) {
        return value.map(sanitizeValue);
    }
    if (value && typeof value === "object") {
        const clean = {};
        for (const [k, v] of Object.entries(value)) {
            if (
                k === "__proto__" ||
                k === "constructor" ||
                k === "prototype" ||
                k.startsWith("$") ||
                k.includes(".")
            ) {
                continue;
            }
            clean[k] = sanitizeValue(v);
        }
        return clean;
    }
    return value;
};

app.use((req, res, next) => {
    if (req.body && typeof req.body === "object") {
        req.body = sanitizeValue(req.body);
    }
    next();
});

// rate limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests, please try again later" },
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 25,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.socket?.remoteAddress || "unknown",
    message: { success: false, message: "Too many authentication attempts, please try again later" },
});

app.use("/api", apiLimiter);
app.use("/api/user", authLimiter);

// db connection
connectDB();

// api endpoints
app.use("/api/food", foodRouter);
app.use(
    "/images",
    express.static("uploads", {
        dotfiles: "ignore",
        setHeaders: (res) => {
            res.setHeader("X-Content-Type-Options", "nosniff");
        },
    })
);
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

app.get("/", (req, res) => {
    res.send("Api working");
});

// central error handler (avoids leaking stack traces)
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        const message =
            err.code === "LIMIT_FILE_SIZE"
                ? "Image file is too large (max 5MB)"
                : "Invalid image upload";
        return res.status(400).json({ success: false, message });
    }
    if (err && err.message === "CORS origin not allowed") {
        return res.status(403).json({ success: false, message: "CORS origin not allowed" });
    }
    if (err && err.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "Invalid JSON payload" });
    }
    if (err && (err.type === "entity.too.large" || err.status === 413)) {
        return res.status(413).json({ success: false, message: "Request payload is too large" });
    }
    if (err && (err.type === "charset.unsupported" || err.status === 415)) {
        return res.status(415).json({ success: false, message: "Unsupported request charset" });
    }
    console.error("Unhandled error:", err?.message || err);
    return res.status(500).json({ success: false, message: "Internal server error" });
});

app.listen(port, () => {
    console.log(`server started on http://localhost:${port}`);
});
