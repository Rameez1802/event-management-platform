
import mongoose from "mongoose";

const landingPageSectionSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: [
                "about",
                "schedule",
                "speakers",
                "sponsors",
                "faq",
                "venue",
                "contact"
            ],
            required: true
        },
        title: {
            type: String,
            default: ""
        },
        content: {
            type: String,
            default: ""
        },
        visible: {
            type: Boolean,
            default: true
        },
        order: {
            type: Number,
            default: 0
        }
    },
    { _id: true }
);

const landingPageSchema = new mongoose.Schema(
    {
        theme: {
            type: String,
            enum: ["modern", "minimal", "dark"],
            default: "modern"
        },
        primaryColor: {
            type: String,
            default: "#4F46E5"
        },
        secondaryColor: {
            type: String,
            default: "#0F172A"
        },
        backgroundColor: {
            type: String,
            default: "#FFFFFF"
        },

        textColor: {
            type: String,
            default: "#111827"
        },

        fontFamily: {
            type: String,
            enum: ["Inter", "Roboto", "Poppins", "Open Sans"],
            default: "Inter"
        },

        buttonStyle: {
            type: String,
            enum: ["rounded", "square", "pill"],
            default: "rounded"
        },

        heroStyle: {
            type: String,
            enum: ["solid", "gradient"],
            default: "solid"
        },

        sections: {
            type: [landingPageSectionSchema],
            default: [
                {
                    type: "about",
                    title: "About This Event",
                    content: "",
                    visible: true,
                    order: 0
                },
                {
                    type: "schedule",
                    title: "Event Schedule",
                    content: "",
                    visible: true,
                    order: 1
                },
                {
                    type: "speakers",
                    title: "Our Speakers",
                    content: "",
                    visible: true,
                    order: 2
                },
                {
                    type: "sponsors",
                    title: "Our Sponsors",
                    content: "",
                    visible: true,
                    order: 3
                },
                {
                    type: "faq",
                    title: "Frequently Asked Questions",
                    content: "",
                    visible: true,
                    order: 3
                },
                {
                    type: "venue",
                    title: "Event Venue",
                    content: "",
                    visible: true,
                    order: 4
                },
                {
                    type: "contact",
                    title: "Contact Information",
                    content: "",
                    visible: true,
                    order: 5
                }
            ]
        },
        published: {
            type: Boolean,
            default: false
        }
    },
    { _id: false }
);

const registrationFieldSchema = new mongoose.Schema(
    {
        label: {
            type: String,
            required: true,
            trim: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        type: {
            type: String,
            enum: [
                "text",
                "textarea",
                "email",
                "phone",
                "number",
                "dropdown",
                "radio",
                "checkbox",
                "date"
            ],
            required: true
        },
        required: {
            type: Boolean,
            default: false
        },
        placeholder: {
            type: String,
            default: ""
        },
        options: {
            type: [String],
            default: []
        },
        order: {
            type: Number,
            default: 0
        }
    },
    { _id: true }
);


const ticketCategorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 60
        },
        description: {
            type: String,
            default: "",
            maxlength: 300
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        registeredCount: {
            type: Number,
            default: 0,
            min: 0
        },
        order: {
            type: Number,
            default: 0
        }
    },
    { _id: true }
);



const eventSchema = new mongoose.Schema(


    {
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
            index: true
        },

        name: {
            type: String,
            required: [true, "Event name is required"],
            trim: true,
            maxlength: 150
        },

        slug: {
            type: String,
            unique: true,
            required: true,
            lowercase: true,
            trim: true
        },

        description: {
            type: String,
            required: [true, "Event description is required"],
            maxlength: 3000
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Technology",
                "Education",
                "Business",
                "Music",
                "Sports",
                "Workshop",
                "Conference",
                "Other"
            ]
        },

        date: {
            type: Date,
            required: true
        },

        startTime: {
            type: String,
            required: true
        },

        endTime: {
            type: String,
            required: true
        },

        eventType: {
            type: String,
            enum: ["online", "offline"],
            required: true
        },

        venue: {
            type: String,
            default: ""
        },

        address: {
            type: String,
            default: ""
        },

        meetingLink: {
            type: String,
            default: ""
        },

        organizerDetails: {
            name: {
                type: String,
                required: true
            },
            email: {
                type: String,
                required: true
            },
            phone: {
                type: String,
                required: true
            }
        },

        contactInformation: {
            email: String,
            phone: String
        },

        banner: {
            type: String,
            default: ""
        },

        bannerPublicId: {
            type: String,
            default: ""
        },

        logo: {
            type: String,
            default: ""
        },

        logoPublicId: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["draft", "published", "cancelled"],
            default: "draft"
        },

        landingPage: {
            type: landingPageSchema,
            default: () => ({})
        },

        registrationFields: {
            type: [registrationFieldSchema],
            default: []
        },


        // FREE TICKET CATEGORIES
        ticketCategories: {
            type: [ticketCategorySchema],
            default: []
        },

        // Overall event registration capacity
        maxRegistrations: {
            type: Number,
            default: null,
            min: 1
        },

        registrationCount: {
            type: Number,
            default: 0,
            min: 0
        },

        // Registration availability dates
        registrationStartDate: {
            type: Date,
            default: null
        },

        registrationEndDate: {
            type: Date,
            default: null
        },

        // Organizer can manually close registrations
        registrationsClosed: {
            type: Boolean,
            default: false
        },

        moderationReason: {
            type: String,
            default: ""
        },

        moderatedAt: {
            type: Date,
            default: null
        },

        moderatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            default: null
        },

    },
    {
        timestamps: true
    }

);

// Useful indexes
eventSchema.index({ organizationId: 1, date: 1 });
eventSchema.index({ organizationId: 1, status: 1 });

const Event = mongoose.model("Event", eventSchema);

export default Event;
