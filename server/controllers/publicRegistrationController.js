
import mongoose from "mongoose";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import Notification from "../models/Notification.js";
import { sendConfirmationEmail } from "../utils/sendConfirmationEmail.js";

const isEmpty = (value) =>
    value === undefined ||
    value === null ||
    value === "" ||
    (Array.isArray(value) && value.length === 0);

const validateFieldValue = (field, value) => {
    if (field.required && isEmpty(value)) {
        return `${field.label} is required.`;
    }

    if (isEmpty(value)) return null;

    switch (field.type) {
        case "email":
            if (
                typeof value !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
            ) {
                return `Please enter a valid ${field.label}.`;
            }
            break;

        case "phone":
            if (
                typeof value !== "string" ||
                !/^\+?[0-9\s()-]{7,20}$/.test(value.trim())
            ) {
                return `Please enter a valid ${field.label}.`;
            }
            break;

        case "number":
            if (
                (typeof value !== "string" && typeof value !== "number") ||
                String(value).trim() === "" ||
                !Number.isFinite(Number(value))
            ) {
                return `${field.label} must be a valid number.`;
            }
            break;

        case "date":
            if (
                typeof value !== "string" ||
                Number.isNaN(Date.parse(value))
            ) {
                return `Please enter a valid ${field.label}.`;
            }
            break;

        case "dropdown":
        case "radio":
            if (
                typeof value !== "string" ||
                !(field.options || []).includes(value)
            ) {
                return `Please select a valid option for ${field.label}.`;
            }
            break;

        case "checkbox":
            if (
                !Array.isArray(value) ||
                value.some(
                    (item) =>
                        typeof item !== "string" ||
                        !(field.options || []).includes(item)
                ) ||
                new Set(value).size !== value.length
            ) {
                return `Please select valid options for ${field.label}.`;
            }
            break;

        case "text":
        case "textarea":
            if (typeof value !== "string" || value.length > 2000) {
                return `${field.label} must be text with a maximum of 2000 characters.`;
            }
            break;

        default:
            return `Unsupported field type for ${field.label}.`;
    }

    return null;
};

export const registerForEvent = async (req, res) => {
    const session = await mongoose.startSession();

    let registration;
    let eventForNotification;

    try {
        const { slug } = req.params;

        const {
            attendeeName,
            attendeeEmail,
            attendeePhone,
            ticketCategoryId,
            customResponses = {}
        } = req.body;

        // Validate standard fields
        if (
            typeof attendeeName !== "string" ||
            !attendeeName.trim() ||
            typeof attendeeEmail !== "string" ||
            !attendeeEmail.trim() ||
            typeof attendeePhone !== "string" ||
            !attendeePhone.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please complete your name, email and phone number."
            });
        }

        const name = attendeeName.trim();
        const email = attendeeEmail.trim().toLowerCase();
        const phone = attendeePhone.trim();

        if (
            name.length > 100 ||
            email.length > 254 ||
            phone.length > 20
        ) {
            return res.status(400).json({
                success: false,
                message: "One or more fields exceed the allowed length."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (!/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number."
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(ticketCategoryId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid ticket category."
            });
        }

        if (
            !customResponses ||
            typeof customResponses !== "object" ||
            Array.isArray(customResponses)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid custom form responses."
            });
        }

        await session.withTransaction(async () => {
            // Find published event
            const event = await Event.findOne({
                slug,
                status: "published",
                "landingPage.published": true
            }).session(session);

            if (!event) {
                throw new Error("EVENT_NOT_AVAILABLE");
            }

            // Check manual closure
            if (event.registrationsClosed) {
                throw new Error("REGISTRATIONS_CLOSED");
            }

            // Check registration dates
            const now = new Date();

            if (
                event.registrationStartDate &&
                now < event.registrationStartDate
            ) {
                throw new Error("REGISTRATION_NOT_STARTED");
            }

            if (
                event.registrationEndDate &&
                now >= event.registrationEndDate
            ) {
                throw new Error("REGISTRATION_ENDED");
            }

            // Check overall capacity
            if (
                event.maxRegistrations !== null &&
                event.maxRegistrations !== undefined &&
                event.registrationCount >= event.maxRegistrations
            ) {
                throw new Error("EVENT_CAPACITY_FULL");
            }

            // Find selected ticket
            const ticket = event.ticketCategories.id(ticketCategoryId);

            if (!ticket) {
                throw new Error("INVALID_TICKET");
            }

            // Check ticket capacity
            if (ticket.registeredCount >= ticket.quantity) {
                throw new Error("TICKET_CAPACITY_FULL");
            }

            // Validate custom form fields
            const allowedFieldNames = new Set(
                (event.registrationFields || []).map(
                    (field) => field.name
                )
            );

            const unexpectedFields = Object.keys(customResponses).filter(
                (key) => !allowedFieldNames.has(key)
            );

            if (unexpectedFields.length > 0) {
                throw new Error("UNEXPECTED_FORM_FIELDS");
            }

            const savedResponses = [];

            for (const field of event.registrationFields || []) {
                const value = customResponses[field.name];

                const validationError = validateFieldValue(
                    field,
                    value
                );

                if (validationError) {
                    throw new Error(`FORM:${validationError}`);
                }

                if (!isEmpty(value)) {
                    savedResponses.push({
                        fieldId: field._id,
                        label: field.label,
                        value
                    });
                }
            }

            // Prevent duplicate registration
            const existing = await Registration.findOne({
                eventId: event._id,
                attendeeEmail: email
            }).session(session);

            if (existing) {
                throw new Error("DUPLICATE_REGISTRATION");
            }

            // Atomically reserve one overall seat and one category seat.
            // Concurrent transactions updating this event will conflict
            // and be retried by MongoDB's transaction handling.
            const updatedEvent = await Event.updateOne(
                {
                    _id: event._id,
                    registrationsClosed: { $ne: true },
                    registrationCount: event.registrationCount,
                    ticketCategories: {
                        $elemMatch: {
                            _id: ticket._id,
                            registeredCount: ticket.registeredCount
                        }
                    },
                    $or: [
                        { maxRegistrations: null },
                        { maxRegistrations: { $exists: false } },
                        {
                            $expr: {
                                $lt: [
                                    "$registrationCount",
                                    "$maxRegistrations"
                                ]
                            }
                        }
                    ]
                },
                {
                    $inc: {
                        registrationCount: 1,
                        "ticketCategories.$.registeredCount": 1
                    }
                },
                { session }
            );

            if (updatedEvent.modifiedCount !== 1) {
                throw new Error("CAPACITY_CHANGED");
            }

            // Save participant
            const created = await Registration.create(
                [{
                    eventId: event._id,
                    organizationId: event.organizationId,
                    attendeeName: name,
                    attendeeEmail: email,
                    attendeePhone: phone,
                    ticketCategoryId: ticket._id,
                    ticketCategoryName: ticket.name,
                    customResponses: savedResponses,
                    status: "registered"
                }],
                { session }
            );

            registration = created[0];
            eventForNotification = event;
        });

        // Notification after successful transaction
        try {
            await Notification.create({
                organizationId: eventForNotification.organizationId,
                eventId: eventForNotification._id,
                registrationId: registration._id,
                type: "new_registration",
                title: "New Event Registration",
                message: `${name} registered for ${eventForNotification.name}.`
            });
        } catch (notificationError) {
            console.error(
                "Registration notification error:",
                notificationError
            );
        }

        // Send confirmation email
        try {
            await sendConfirmationEmail(registration, eventForNotification);
        } catch (emailError) {
            console.error("Confirmation email error:", emailError);
        }

        return res.status(201).json({
            success: true,
            message: "Registration completed successfully!",
            registration: {
                id: registration._id,
                registrationId: registration.registrationId,
                attendeeName: registration.attendeeName,
                attendeeEmail: registration.attendeeEmail,
                ticketCategoryName: registration.ticketCategoryName,
                status: registration.status,
                customResponses: registration.customResponses
            }
        });

    } catch (error) {
        console.error("Event registration error:", error);

        const errors = {
            EVENT_NOT_AVAILABLE: [404, "This event is not available for registration."],
            REGISTRATIONS_CLOSED: [400, "Registrations are currently closed."],
            REGISTRATION_NOT_STARTED: [400, "Registration has not started yet."],
            REGISTRATION_ENDED: [400, "The registration deadline has passed."],
            EVENT_CAPACITY_FULL: [400, "Sorry, all event seats are booked."],
            INVALID_TICKET: [400, "Please select a valid ticket category."],
            TICKET_CAPACITY_FULL: [400, "This ticket category is fully booked."],
            DUPLICATE_REGISTRATION: [409, "You are already registered for this event."],
            UNEXPECTED_FORM_FIELDS: [400, "The form contains unexpected fields. Please refresh and try again."],
            CAPACITY_CHANGED: [409, "Availability changed. Please refresh and try again."]
        };

        if (error.message.startsWith("FORM:")) {
            return res.status(400).json({
                success: false,
                message: error.message.replace("FORM:", "")
            });
        }

        if (errors[error.message]) {
            const [status, message] = errors[error.message];

            return res.status(status).json({
                success: false,
                message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You are already registered for this event."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to complete registration."
        });

    } finally {
        await session.endSession();
    }
};
