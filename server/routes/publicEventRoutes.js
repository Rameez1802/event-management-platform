
import express from "express";
import { getPublicEvent } from "../controllers/publicEventController.js";

const router = express.Router();

// Public route: no authentication required
router.get("/:slug", getPublicEvent);

export default router;
