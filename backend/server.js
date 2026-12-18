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

app.listen(PORT, () => {
  console.log(`[BloodCare Server]: Running in production on http://localhost:${PORT}`);
});