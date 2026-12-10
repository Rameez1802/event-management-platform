
import express from "express";
import {
  registerForEvent
} from "../controllers/publicRegistrationController.js";

const router = express.Router();

// Public registration — no login required
router.post("/:slug/register", registerForEvent);

export default router;
