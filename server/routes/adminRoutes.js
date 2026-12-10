import express from "express";

import {
  getAdminDashboardStats,
  getAllOrganizations,
  updateOrganizationStatus,
  getAllEvents,
  takeDownEvent,
} from "../controllers/adminController.js";

import { adminProtect } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.use(adminProtect);

router.get("/dashboard/stats", getAdminDashboardStats);

router.get("/organizations", getAllOrganizations);

router.patch("/organizations/:id/status", updateOrganizationStatus);

router.get("/events", getAllEvents);

router.patch("/events/:id/takedown", takeDownEvent);

export default router;