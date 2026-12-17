const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const app = express();

// Trust reverse proxy (Render, Railway, Vercel) for accurate IP & secure cookies
app.set("trust proxy", 1);

// Security HTTP headers
app.use(helmet());

// Limit JSON body size to mitigate large-payload DoS
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""));

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (e.g., server-to-server, curl, health checks)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});
app.use("/api", apiLimiter);

// Root & health check endpoints
app.get("/", (req, res) => {
  res.status(200).json({ status: "ok", message: "Resume Match API is running" });
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

//Require all routes here
const authRouter = require("./routes/auth.routes");
const interviewRoutes = require("./routes/interview.routes");

//Using all the routes here
app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRoutes);

// Global error handler (handles Multer, CORS, and unexpected errors safely)
app.use((err, req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File too large. Maximum size is 3 MB." });
  }
  if (err.message === "Only PDF files are allowed") {
    return res.status(400).json({ message: err.message });
  }
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "CORS policy violation" });
  }
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
