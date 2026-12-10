
import mongoose from "mongoose";
import { randomBytes } from "crypto";

const registrationSchema = new mongoose.Schema(
    {
        registrationId: {
            type: String,
            unique: true,
            sparse: true,
            default: () =>
                `EVT-${randomBytes(6).toString("hex").toUpperCase()}`
        },

        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true,
            index: true
        },

        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
            index: true
        },

        attendeeName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        attendeeEmail: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        attendeePhone: {
            type: String,
            required: true,
            trim: true,
            maxlength: 20
        },

        // Selected free ticket category
        ticketCategoryId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        ticketCategoryName: {
            type: String,
            required: true,
            trim: true
        },

        customResponses: [
            {
                fieldId: {
                    type: mongoose.Schema.Types.ObjectId,
                    required: true
                },
                label: {
                    type: String,
                    required: true
                },
                value: {
                    type: mongoose.Schema.Types.Mixed,
                    default: ""
                }
            }
        ],

        status: {
            type: String,
            enum: ["registered", "cancelled"],
            default: "registered"
        }
    },
    {
        timestamps: true
    }
);

// One registration per email for each event
registrationSchema.index(
    { eventId: 1, attendeeEmail: 1 },
    { unique: true }
);


// Organization dashboard statistics
registrationSchema.index({
    organizationId: 1,
    createdAt: -1
});

const Registration = mongoose.model(
    "Registration",
    registrationSchema
);

export default Registration;
