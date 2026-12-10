
import mongoose from "mongoose";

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
    }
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
