
import mongoose from "mongoose";
import Event from "../models/Event.js";

const allowedTypes = [
    "text",
    "textarea",
    "email",
    "phone",
    "number",
    "dropdown",
    "radio",
    "checkbox",
    "date"
];

const makeFieldName = (label) =>
    label
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");

export const getRegistrationForm = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

        const event = await Event.findOne({
            _id: id,
            organizationId: req.organization._id
        }).select("name registrationFields");

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        return res.status(200).json({
            success: true,
            event: {
                id: event._id,
                name: event.name,
                registrationFields: event.registrationFields
            }
        });
    } catch (error) {
        console.error("Get registration form error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load registration form."
        });
    }
};

export const updateRegistrationForm = async (req, res) => {
    try {
        const { id } = req.params;
        const { fields } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

        if (!Array.isArray(fields) || fields.length > 30) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid list of up to 30 fields."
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

        const usedNames = new Set();

        const cleanedFields = [];

        for (let index = 0; index < fields.length; index++) {
            const field = fields[index];

            if (
                !field ||
                typeof field.label !== "string" ||
                !field.label.trim() ||
                !allowedTypes.includes(field.type)
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid field at position ${index + 1}.`
                });
            }

            const label = field.label.trim();

            if (label.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Field labels cannot exceed 100 characters."
                });
            }

            const baseName = makeFieldName(label);

            if (!baseName) {
                return res.status(400).json({
                    success: false,
                    message: `Please provide a valid label for field ${index + 1}.`
                });
            }

            let name = baseName;
            let suffix = 2;

            while (usedNames.has(name)) {
                name = `${baseName}_${suffix++}`;
            }

            usedNames.add(name);

            const usesOptions = [
                "dropdown",
                "radio",
                "checkbox"
            ].includes(field.type);

            const options = usesOptions
                ? (Array.isArray(field.options) ? field.options : [])
                    .map((option) => String(option).trim())
                    .filter(Boolean)
                : [];

            if (
                usesOptions &&
                (options.length < 2 || options.length > 30)
            ) {
                return res.status(400).json({
                    success: false,
                    message: `${label} must have between 2 and 30 options.`
                });
            }

            if (new Set(options).size !== options.length) {
                return res.status(400).json({
                    success: false,
                    message: `Duplicate options are not allowed in ${label}.`
                });
            }

            cleanedFields.push({
                label,
                name,
                type: field.type,
                required: Boolean(field.required),
                placeholder:
                    typeof field.placeholder === "string"
                        ? field.placeholder.trim().slice(0, 150)
                        : "",
                options,
                order: index
            });
        }

        event.registrationFields = cleanedFields;
        await event.save();

        return res.status(200).json({
            success: true,
            message: "Registration form saved successfully.",
            registrationFields: event.registrationFields
        });
    } catch (error) {
        console.error("Update registration form error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to save registration form."
        });
    }
};
