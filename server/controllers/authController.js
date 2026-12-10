
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import Organization from "../models/Organization.js";

// Generate JWT token
const generateToken = (organizationId) => {
  return jwt.sign(
    { id: organizationId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// Set secure authentication cookie
const setTokenCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.cookie("token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/"
  });
};

// Format organization response
const organizationResponse = (organization) => ({
  id: organization._id,
  organizationName: organization.organizationName,
  email: organization.email,
  phone: organization.phone,
  logo: organization.logo,
  description: organization.description,
  createdAt: organization.createdAt
});

// ORGANIZATION REGISTRATION
export const registerOrganization = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg
      });
    }

    const {
      organizationName,
      email,
      phone,
      password,
      logo,
      description
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const existingOrganization = await Organization.findOne({
      email: normalizedEmail
    });

    if (existingOrganization) {
      return res.status(409).json({
        success: false,
        message: "An organization with this email already exists."
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create organization
    const organization = await Organization.create({
      organizationName,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      logo: logo || "",
      description: description || ""
    });

    // Generate JWT
    const token = generateToken(organization._id);

    setTokenCookie(res, token);

    return res.status(201).json({
      success: true,
      message: "Organization registered successfully!",
      organization: organizationResponse(organization)
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered."
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again."
    });
  }
};

// ORGANIZATION LOGIN
export const loginOrganization = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg
      });
    }

    const { email, password } = req.body;

    const organization = await Organization.findOne({
      email: email.toLowerCase().trim()
    }).select("+password");

    if (!organization) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(
      password,
      organization.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    if (!organization.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your organization account is inactive."
      });
    }

    const token = generateToken(organization._id);

    setTokenCookie(res, token);

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      organization: organizationResponse(organization)
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again."
    });
  }
};

// GET CURRENT ORGANIZATION
export const getCurrentOrganization = async (req, res) => {
  return res.status(200).json({
    success: true,
    organization: organizationResponse(req.organization)
  });
};

// ORGANIZATION LOGOUT
export const logoutOrganization = async (req, res) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/"
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully."
  });
};
