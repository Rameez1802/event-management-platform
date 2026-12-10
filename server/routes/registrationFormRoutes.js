
import express from "express";
import {
    getRegistrationForm,
    updateRegistrationForm
} from "../controllers/registrationFormController.js";
import {protect} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:id/registration-form", protect, getRegistrationForm);
router.put("/:id/registration-form", protect, updateRegistrationForm);

export default router;
