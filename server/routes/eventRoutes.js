
import express from "express";

import {
  createEvent,
  getOrganizationEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  publishEvent,
    unpublishEvent,
    updateRegistrationStatus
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

// Publish event
router.patch("/:id/publish", publishEvent);

// Unpublish event
router.patch("/:id/unpublish", unpublishEvent);

// Close or reopen registrations
router.patch("/:id/registration-status", updateRegistrationStatus);

// Delete event
router.delete("/:id", deleteEvent);

export default router;
