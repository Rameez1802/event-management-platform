
import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please login to access this resource."
      });
    }

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Find authenticated organization
    const organization = await Organization.findById(
      decoded.id
    );

    if (!organization || !organization.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive account."
      });
    }

    // Attach organization to request
    req.organization = organization;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Session expired or invalid. Please login again."
    });
  }
};
