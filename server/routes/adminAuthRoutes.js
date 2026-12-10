import express from "express";

import {
    loginAdmin,
    getCurrentAdmin,
    logoutAdmin
} from "../controllers/adminAuthController.js";

import { adminProtect } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.post("/login", loginAdmin);
router.get("/me", adminProtect, getCurrentAdmin);
router.post("/logout", adminProtect, logoutAdmin);
router.post("/logout", logoutAdmin);

export default router;