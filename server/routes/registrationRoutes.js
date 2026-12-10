import express from "express";
import {
  getParticipants,
  cancelRegistration,
  getRegistrationAnalytics
} from "../controllers/registrationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getParticipants);

// Registration analytics
router.get("/analytics", protect, getRegistrationAnalytics);

router.patch("/:id/cancel", protect, cancelRegistration);

export default router;