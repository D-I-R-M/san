const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

dotenv.config();

// Initialize MongoDB connection
connectDB();

const app = express();

// Behind a reverse proxy (e.g. Render) req.ip would otherwise be the proxy's address for
// every visitor, so the chat rate limit would be shared by everyone.
app.set("trust proxy", 1);

// Global Middleware
app.use(cors());
app.use(express.json());

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    message: "Blood Donation Management System REST API is healthy and running",
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));
app.use("/api/donors", require("./routes/donorRoutes"));
app.use("/api/blood-banks", require("./routes/bloodBankRoutes"));
app.use("/api/inventory", require("./routes/inventoryRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));

// Serve the built React frontend (single-service deployment, e.g. Render)
const path = require("path");
const distPath = path.join(__dirname, "../frontend/dist");
app.use(express.static(distPath));
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

// Fallback error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`[BloodCare Server]: Running in production on http://localhost:${PORT}`);
});

// Render's proxy keeps connections to this server open for reuse (up to ~75s). Node's default
// idle timeout is only 5s, so the proxy ends up reusing connections Node has already closed,
// which shows up as 502 Bad Gateway on later requests. Keep our timeouts longer than the proxy's.
server.keepAliveTimeout = 120 * 1000;
server.headersTimeout = 125 * 1000;

// A stray error in one request must not take the whole service down (every request would then 502).
process.on("unhandledRejection", (reason) => {
  console.error("[Unhandled Rejection]:", reason);
});
process.on("uncaughtException", (err) => {
  console.error("[Uncaught Exception]:", err);
});