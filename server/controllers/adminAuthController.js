import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

// Generate admin JWT
const generateAdminToken = (adminId) => {
  if (!process.env.ADMIN_JWT_SECRET) {
    throw new Error("ADMIN_JWT_SECRET is not configured.");
  }

  return jwt.sign(
    { id: adminId, role: "admin" },
    process.env.ADMIN_JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// Set admin authentication cookie
const setAdminCookie = (res, token) => {
    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("adminToken", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/"
    });
};

// Admin response
const adminResponse = (admin) => ({
    id: admin._id,
    name: admin.name,
    email: admin.email,
    createdAt: admin.createdAt
});

// ADMIN LOGIN
export const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!admin.isActive) {
            return res.status(403).json({
                success: false,
                message: "Admin account is inactive."
            });
        }

        const token = generateAdminToken(admin._id);

        setAdminCookie(res, token);

        return res.status(200).json({
            success: true,
            message: "Admin login successful.",
            admin: adminResponse(admin)
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Admin login failed."
        });
    }
};

// GET CURRENT ADMIN
export const getCurrentAdmin = async (req, res) => {
    return res.status(200).json({
        success: true,
        admin: adminResponse(req.admin)
    });
};

// ADMIN LOGOUT
export const logoutAdmin = async (req, res) => {
    const isProduction = process.env.NODE_ENV === "production";

    res.clearCookie("adminToken", {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/"
    });

    return res.status(200).json({
        success: true,
        message: "Admin logged out successfully."
    });
};