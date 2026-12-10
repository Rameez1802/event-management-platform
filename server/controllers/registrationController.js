
import mongoose from "mongoose";
import Registration from "../models/Registration.js";
import Event from "../models/Event.js";

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET ALL PARTICIPANTS
export const getParticipants = async (req, res) => {
    try {
        const {
            search = "",
            eventId = "",
            status = "",
            ticketCategoryId = "",
            startDate = "",
            endDate = ""
        } = req.query;

        const filter = {
            organizationId: req.organization._id
        };

        // Event filter
        if (eventId) {
            if (!mongoose.Types.ObjectId.isValid(eventId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event ID."
                });
            }

            filter.eventId = eventId;
        }

        // Registration status filter
        if (status) {
            if (!["registered", "cancelled"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid registration status."
                });
            }

            filter.status = status;
        }

        // Ticket category filter
        if (ticketCategoryId) {
            if (!mongoose.Types.ObjectId.isValid(ticketCategoryId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ticket category."
                });
            }

            filter.ticketCategoryId = ticketCategoryId;
        }

        // Search by name, email or phone
        if (search.trim()) {
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { attendeeName: searchRegex },
                { attendeeEmail: searchRegex },
                { attendeePhone: searchRegex }
            ];
        }

        // Registration date filter
        if (startDate || endDate) {
            const createdAt = {};

            if (startDate) {
                const start = new Date(startDate);

                if (Number.isNaN(start.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid start date."
                    });
                }

                start.setHours(0, 0, 0, 0);
                createdAt.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);

                if (Number.isNaN(end.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid end date."
                    });
                }

                end.setHours(0, 0, 0, 0);
                end.setDate(end.getDate() + 1);
                createdAt.$lt = end;
            }

            if (
                createdAt.$gte &&
                createdAt.$lt &&
                createdAt.$gte >= createdAt.$lt
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Start date cannot be after end date."
                });
            }

            filter.createdAt = createdAt;
        }

        const participants = await Registration.find(filter)
            .populate("eventId", "name date slug")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: participants.length,
            participants
        });

    } catch (error) {
        console.error("Get participants error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch participants."
        });
    }
};

// CANCEL REGISTRATION
export const cancelRegistration = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        let cancelledRegistration;

        await session.withTransaction(async () => {
            const registration = await Registration.findOne({
                _id: req.params.id,
                organizationId: req.organization._id
            }).session(session);

            if (!registration) {
                throw new Error("REGISTRATION_NOT_FOUND");
            }

            if (registration.status === "cancelled") {
                throw new Error("ALREADY_CANCELLED");
            }

            const updatedEvent = await Event.updateOne(
                {
                    _id: registration.eventId,
                    organizationId: req.organization._id,
                    registrationCount: { $gt: 0 },
                    ticketCategories: {
                        $elemMatch: {
                            _id: registration.ticketCategoryId,
                            registeredCount: { $gt: 0 }
                        }
                    }
                },
                {
                    $inc: {
                        registrationCount: -1,
                        "ticketCategories.$.registeredCount": -1
                    }
                },
                { session }
            );

            if (updatedEvent.modifiedCount !== 1) {
                throw new Error("COUNTER_UPDATE_FAILED");
            }

            registration.status = "cancelled";
            await registration.save({ session });

            cancelledRegistration = registration;
        });

        return res.status(200).json({
            success: true,
            message: "Registration cancelled successfully. Seats have been released.",
            registration: cancelledRegistration
        });

    } catch (error) {
        console.error("Cancel registration error:", error);

        const errors = {
            REGISTRATION_NOT_FOUND: [404, "Registration not found."],
            ALREADY_CANCELLED: [400, "This registration is already cancelled."],
            COUNTER_UPDATE_FAILED: [
                409,
                "Unable to update event capacity. Please check the event counters."
            ]
        };

        if (errors[error.message]) {
            const [status, message] = errors[error.message];

            return res.status(status).json({
                success: false,
                message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to cancel registration."
        });

    } finally {
        await session.endSession();
    }
};

// GET REGISTRATION ANALYTICS
export const getRegistrationAnalytics = async (req, res) => {
    try {
        const { eventId = "" } = req.query;

        const match = {
            organizationId: new mongoose.Types.ObjectId(
                req.organization._id
            ),
            createdAt: {
                $gte: new Date(
                    Date.now() - 29 * 24 * 60 * 60 * 1000
                )
            }
        };

        if (eventId) {
            if (!mongoose.Types.ObjectId.isValid(eventId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event ID."
                });
            }

            match.eventId = new mongoose.Types.ObjectId(eventId);
        }

        const analytics = await Registration.aggregate([
            { $match: match },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$createdAt",
                            timezone: "Asia/Kolkata"
                        }
                    },
                    registrations: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    _id: 0,
                    date: "$_id",
                    registrations: 1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            analytics
        });

    } catch (error) {
        console.error("Registration analytics error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch registration analytics."
        });
    }
};
