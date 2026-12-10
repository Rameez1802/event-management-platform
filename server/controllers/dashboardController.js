
import mongoose from "mongoose";

// GET ORGANIZATION DASHBOARD
export const getDashboardStats = async (req, res) => {
    try {
        const organizationId = new mongoose.Types.ObjectId(
            req.organization._id
        );

        const db = mongoose.connection.db;

        const eventsCollection = db.collection("events");
        const registrationsCollection = db.collection("registrations");

        const now = new Date();

        // Total events
        const totalEvents = await eventsCollection.countDocuments({
            organizationId
        });

        // Active events (published events)
        const activeEvents = await eventsCollection.countDocuments({
            organizationId,
            status: "published"
        });

        // Total registrations
        const totalRegistrations =
            await registrationsCollection.countDocuments({
                organizationId
            });

        // Upcoming events
        const upcomingEvents = await eventsCollection
            .find({
                organizationId,
                date: { $gte: now },
                status: "published"
            })
            .sort({ date: 1 })
            .limit(5)
            .toArray();

        // Past events
        const pastEvents = await eventsCollection
            .find({
                organizationId,
                date: { $lt: now }
            })
            .sort({ date: -1 })
            .limit(5)
            .toArray();

        // Recent registrations
        const recentRegistrations = await registrationsCollection
            .find({ organizationId })
            .sort({ createdAt: -1 })
            .limit(5)
            .toArray();

        return res.status(200).json({
            success: true,
            stats: {
                totalEvents,
                activeEvents,
                totalRegistrations,
                upcomingEventsCount: upcomingEvents.length
            },
            upcomingEvents,
            pastEvents,
            recentRegistrations
        });

    } catch (error) {
        console.error("Dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load dashboard information."
        });
    }
};
