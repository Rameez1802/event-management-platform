
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  getLandingPage,
  updateLandingPage,
  publishLandingPage
} from "../controllers/landingPageController.js";

const router = express.Router();

router.use(protect);

router.get("/:id/landing-page", getLandingPage);

router.put("/:id/landing-page", updateLandingPage);

router.patch(
  "/:id/landing-page/publish",
  publishLandingPage
);

export default router;
