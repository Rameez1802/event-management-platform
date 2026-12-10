import Organization from "../models/Organization.js";
import cloudinary from "../config/cloudinary.js";
import bcrypt from "bcryptjs";

export const getOrganizationProfile = async (req, res) => {
  try {
    const organization = await Organization.findById(
      req.organization._id
    ).select("-password");

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found"
      });
    }

    res.status(200).json({
      success: true,
      organization
    });
  } catch (error) {
    console.error("Get organization profile error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch organization profile"
    });
  }
};

export const updateOrganizationProfile = async (req, res) => {
  try {
    const { organizationName, phone, description } = req.body;

    if (!organizationName || !organizationName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Organization name is required"
      });
    }

    if (organizationName.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Organization name cannot exceed 100 characters"
      });
    }

    const organization = await Organization.findById(
      req.organization._id
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found"
      });
    }

    organization.organizationName = organizationName.trim();
    organization.phone = phone?.trim() || "";
    organization.description = description?.trim() || "";

    await organization.save();

    const updatedOrganization = await Organization.findById(
      organization._id
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Organization profile updated successfully",
      organization: updatedOrganization
    });
  } catch (error) {
    console.error("Update organization profile error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update organization profile"
    });
  }
};

export const updateOrganizationLogo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image"
      });
    }

    const organization = await Organization.findById(
      req.organization._id
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found"
      });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "event-platform/organizations",
          resource_type: "image"
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(req.file.buffer);
    });

    organization.logo = result.secure_url;
    await organization.save();

    res.status(200).json({
      success: true,
      message: "Organization logo updated successfully",
      logo: organization.logo
    });
  } catch (error) {
    console.error("Organization logo upload error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload organization logo"
    });
  }
};


export const changeOrganizationPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters"
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirmation do not match"
      });
    }

    const organization = await Organization.findById(
      req.organization._id
    ).select("+password");

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found"
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      organization.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      organization.password
    );

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password"
      });
    }

    organization.password = await bcrypt.hash(newPassword, 12);

    await organization.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error("Change password error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to change password"
    });
  }
};

