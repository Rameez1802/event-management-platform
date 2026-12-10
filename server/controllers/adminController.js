import mongoose from "mongoose";
import Organization from "../models/Organization.js";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";

// GET /api/admin/dashboard/stats
export const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalOrganizations,
      activeOrganizations,
      inactiveOrganizations,
      totalEvents,
      publishedEvents,
      totalRegistrations,
      registeredParticipants,
    ] = await Promise.all([
      Organization.countDocuments(),
      Organization.countDocuments({ isActive: true }),
      Organization.countDocuments({ isActive: false }),
      Event.countDocuments(),
      Event.countDocuments({ status: "published" }),
      Registration.countDocuments(),
      Registration.countDocuments({ status: "registered" }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalOrganizations,
        activeOrganizations,
        inactiveOrganizations,
        totalEvents,
        publishedEvents,
        totalRegistrations,
        registeredParticipants,
      },
    });
  } catch (error) {
    console.error("Admin dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin dashboard statistics.",
    });
  }
};

// GET /api/admin/organizations
export const getAllOrganizations = async (req, res) => {
  try {
    const organizations = await Organization.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    const organizationIds = organizations.map((org) => org._id);

    const eventStats = await Event.aggregate([
      {
        $match: {
          organizationId: { $in: organizationIds },
        },
      },
      {
        $group: {
          _id: "$organizationId",
          totalEvents: { $sum: 1 },
          publishedEvents: {
            $sum: {
              $cond: [{ $eq: ["$status", "published"] }, 1, 0],
            },
          },
        },
      },
    ]);

    const registrationStats = await Registration.aggregate([
      {
        $match: {
          organizationId: { $in: organizationIds },
        },
      },
      {
        $group: {
          _id: "$organizationId",
          totalRegistrations: { $sum: 1 },
          activeRegistrations: {
            $sum: {
              $cond: [{ $eq: ["$status", "registered"] }, 1, 0],
            },
          },
        },
      },
    ]);

    const eventMap = new Map(
      eventStats.map((item) => [item._id.toString(), item])
    );

    const registrationMap = new Map(
      registrationStats.map((item) => [item._id.toString(), item])
    );

    const result = organizations.map((org) => {
      const events = eventMap.get(org._id.toString()) || {};
      const registrations =
        registrationMap.get(org._id.toString()) || {};

      return {
        ...org,
        stats: {
          totalEvents: events.totalEvents || 0,
          publishedEvents: events.publishedEvents || 0,
          totalRegistrations: registrations.totalRegistrations || 0,
          activeRegistrations: registrations.activeRegistrations || 0,
        },
      };
    });

    return res.status(200).json({
      success: true,
      count: result.length,
      organizations: result,
    });
  } catch (error) {
    console.error("Get organizations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organizations.",
    });
  }
};

// PATCH /api/admin/organizations/:id/status
export const updateOrganizationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const organization = await Organization.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true }
    ).select("-password");

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Organization activated successfully."
        : "Organization deactivated successfully.",
      organization,
    });
  } catch (error) {
    console.error("Update organization status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update organization status.",
    });
  }
};

// GET /api/admin/events
export const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate("organizationId", "organizationName email isActive")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Get all events error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch platform events.",
    });
  }
};

// PATCH /api/admin/events/:id/takedown
export const takeDownEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    if (!reason || typeof reason !== "string" || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "A takedown reason is required.",
      });
    }

    if (reason.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Reason cannot exceed 500 characters.",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    event.status = "cancelled";
    event.registrationsClosed = true;
    event.landingPage.published = false;
    event.moderationReason = reason.trim();
    event.moderatedAt = new Date();
    event.moderatedBy = req.admin._id;

    await event.save();

    return res.status(200).json({
      success: true,
      message: "Event taken down successfully.",
      event,
    });
  } catch (error) {
    console.error("Event takedown error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to take down event.",
    });
  }
};