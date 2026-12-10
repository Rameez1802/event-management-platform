import express from "express";
import upload from "../middleware/uploadMiddleware.js";

import {
  getOrganizationProfile,
  updateOrganizationProfile,
  updateOrganizationLogo,
  changeOrganizationPassword
} from "../controllers/organizationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", protect, getOrganizationProfile);

router.put("/profile", protect, updateOrganizationProfile);

router.put("/logo", protect, upload.single("logo"), updateOrganizationLogo);

router.put("/change-password", protect, changeOrganizationPassword);

export default router;
