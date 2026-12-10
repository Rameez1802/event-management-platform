
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import landingPageRoutes from "./routes/landingPageRoutes.js";
import publicEventRoutes from "./routes/publicEventRoutes.js";
import publicRegistrationRoutes from "./routes/publicRegistrationRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import organizationRoutes from "./routes/organizationRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import registrationFormRoutes from "./routes/registrationFormRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const app = express();

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

// Middleware
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Welcome route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Event Management Platform API"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Event Management Platform server is running",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/events", landingPageRoutes);
app.use("/api/public/events", publicEventRoutes);
app.use("/api/public/events", publicRegistrationRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/organization", organizationRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/events", registrationFormRoutes);
app.use("/api/events", ticketRoutes);
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin", adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Authentication routes are ready!");
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
