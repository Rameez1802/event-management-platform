
import mongoose from "mongoose";
import Event from "../models/Event.js";

// GET TICKET SETTINGS
export const getTicketSettings = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

        const event = await Event.findOne({
            _id: id,
            organizationId: req.organization._id
        }).select(
            "name ticketCategories maxRegistrations registrationCount registrationStartDate registrationEndDate registrationsClosed"
        );

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        return res.status(200).json({
            success: true,
            event
        });

    } catch (error) {
        console.error("Get ticket settings error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load ticket settings."
        });
    }
};


// UPDATE TICKET SETTINGS
export const updateTicketSettings = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            ticketCategories,
            maxRegistrations,
            registrationStartDate,
            registrationEndDate
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

        if (
            !Array.isArray(ticketCategories) ||
            ticketCategories.length === 0 ||
            ticketCategories.length > 10
        ) {
            return res.status(400).json({
                success: false,
                message: "Add between 1 and 10 ticket categories."
            });
        }

        const event = await Event.findOne({
            _id: id,
            organizationId: req.organization._id
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        // Validate overall capacity
        if (
            maxRegistrations !== null &&
            maxRegistrations !== undefined &&
            (!Number.isInteger(Number(maxRegistrations)) ||
                Number(maxRegistrations) < 1)
        ) {
            return res.status(400).json({
                success: false,
                message: "Overall capacity must be a positive whole number."
            });
        }

        const normalizedCapacity =
            maxRegistrations === "" || maxRegistrations === null
                ? null
                : Number(maxRegistrations);

        if (
            normalizedCapacity !== null &&
            normalizedCapacity < (event.registrationCount || 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Overall capacity cannot be lower than existing registrations."
            });
        }

        // Validate registration dates
        const startDate = registrationStartDate
            ? new Date(registrationStartDate)
            : null;

        const endDate = registrationEndDate
            ? new Date(registrationEndDate)
            : null;

        if (startDate && Number.isNaN(startDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration start date."
            });
        }

        if (endDate && Number.isNaN(endDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration end date."
            });
        }

        if (startDate && endDate && startDate >= endDate) {
            return res.status(400).json({
                success: false,
                message: "Registration end date must be after start date."
            });
        }

        // Validate ticket categories
        const names = new Set();

        const normalizedTickets = [];

        for (let i = 0; i < ticketCategories.length; i++) {
            const ticket = ticketCategories[i];

            const name =
                typeof ticket.name === "string"
                    ? ticket.name.trim()
                    : "";

            const quantity = Number(ticket.quantity);

            if (!name || name.length > 60) {
                return res.status(400).json({
                    success: false,
                    message: "Every ticket needs a name of up to 60 characters."
                });
            }

            if (names.has(name.toLowerCase())) {
                return res.status(400).json({
                    success: false,
                    message: "Ticket category names must be unique."
                });
            }

            names.add(name.toLowerCase());

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid quantity for ${name}.`
                });
            }

            const existingTicket = ticket._id
                ? event.ticketCategories.id(ticket._id)
                : null;

            if (ticket._id && !existingTicket) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ticket category."
                });
            }

            const registeredCount =
                existingTicket?.registeredCount || 0;

            if (quantity < registeredCount) {
                return res.status(400).json({
                    success: false,
                    message: `Quantity for ${name} cannot be lower than its existing registrations (${registeredCount}).`
                });
            }

            normalizedTickets.push({
                ...(existingTicket
                    ? { _id: existingTicket._id }
                    : {}),
                name,
                description:
                    typeof ticket.description === "string"
                        ? ticket.description.trim().slice(0, 300)
                        : "",
                quantity,
                registeredCount,
                order: i
            });
        }

        // Do not remove categories that have existing registrations
        for (const existingTicket of event.ticketCategories) {
            const stillExists = normalizedTickets.some(
                (ticket) =>
                    ticket._id?.toString() === existingTicket._id.toString()
            );

            if (!stillExists && existingTicket.registeredCount > 0) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot remove ${existingTicket.name} because it already has registrations.`
                });
            }
        }

        // Save settings
        event.ticketCategories = normalizedTickets;
        event.maxRegistrations = normalizedCapacity;
        event.registrationStartDate = startDate;
        event.registrationEndDate = endDate;

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Ticket settings updated successfully.",
            event
        });

    } catch (error) {
        console.error("Update ticket settings error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update ticket settings."
        });
    }
};
