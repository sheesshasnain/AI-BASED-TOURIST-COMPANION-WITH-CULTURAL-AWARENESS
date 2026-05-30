const express = require("express");
const path = require("path");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./src/routes/auth.routes");
const userRoutes = require("./src/routes/user.routes");
const aiRoutes = require("./src/routes/ai.routes");
const historyRoutes = require("./src/routes/history.routes");
const adminRoutes = require("./src/routes/admin.routes");
const landmarksRoutes = require("./src/routes/landmarks.routes");

const app = express();

const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 90,
  message: "Too many requests from this IP, please try again after a minute.",
});

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(limiter);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/audio", express.static(path.join(__dirname, "python_ai", "output")));

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/ai", aiRoutes);
app.use("/history", historyRoutes);
app.use("/admin", adminRoutes);
app.use("/landmarks", landmarksRoutes);

app.get("/", (req, res) => {
  res.status(200).json({ message: "AI Tourist Companion API is running." });
});

app.use((err, req, res, next) => {
  console.error(err);
  const payload = {
    error: err.message || "Internal server error",
  };
  if (process.env.NODE_ENV !== "production" && err.traceback) {
    payload.traceback = err.traceback;
  }
  return res.status(err.status || 500).json(payload);
});

module.exports = app;
