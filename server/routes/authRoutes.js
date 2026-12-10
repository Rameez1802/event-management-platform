
import express from "express";
import { body } from "express-validator";

import {
  registerOrganization,
  loginOrganization,
  getCurrentOrganization,
  logoutOrganization
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Registration validation
const registerValidation = [
  body("organizationName")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Organization name must be 2-100 characters."),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address."),

  body("phone")
    .trim()
    .matches(/^\+?[0-9\s-]{10,15}$/)
    .withMessage("Please enter a valid phone number."),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters."),

  body("description")
    .optional()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters."),

  body("logo")
    .optional({ values: "falsy" })
    .isURL({ protocols: ["http", "https"] })
    .withMessage("Logo must be a valid HTTP or HTTPS URL.")
];

// Login validation
const loginValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address."),

  body("password")
    .notEmpty()
    .withMessage("Password is required.")
];

// Routes
router.post(
  "/register",
  registerValidation,
  registerOrganization
);

router.post(
  "/login",
  loginValidation,
  loginOrganization
);

router.get(
  "/me",
  protect,
  getCurrentOrganization
);

router.post(
  "/logout",
  logoutOrganization
);

export default router;
