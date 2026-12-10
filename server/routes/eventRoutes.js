
import express from "express";

import {
  createEvent,
  getOrganizationEvents,
  getEventById,
  updateEvent,
  deleteEvent
} from "../controllers/eventController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// All event routes require authentication
router.use(protect);

// Create event
router.post(
  "/",
  upload.fields([
    { name: "banner", maxCount: 1 },
    { name: "logo", maxCount: 1 }
  ]),
  createEvent
);

// Get organization events
router.get("/", getOrganizationEvents);

// Get single event
router.get("/:id", getEventById);

// Update event
router.put(
  "/:id",
  upload.fields([
    { name: "banner", maxCount: 1 },
    { name: "logo", maxCount: 1 }
  ]),
  updateEvent
);

// Delete event
router.delete("/:id", deleteEvent);

export default router;
