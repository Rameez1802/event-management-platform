
import express from "express";

import {
    getTicketSettings,
    updateTicketSettings
} from "../controllers/ticketController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:id/tickets", protect, getTicketSettings);

router.put("/:id/tickets", protect, updateTicketSettings);

export default router;
