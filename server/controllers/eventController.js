
import Event from "../models/Event.js";
import cloudinary from "../config/cloudinary.js";
import slugify from "slugify";

// Generate unique slug
const generateUniqueSlug = async (name, excludeId = null) => {
    const baseSlug = slugify(name, {
        lower: true,
        strict: true,
        trim: true
    });

    let slug = baseSlug;
    let count = 1;

    while (
        await Event.exists({
            slug,
            ...(excludeId ? { _id: { $ne: excludeId } } : {})
        })
    ) {
        slug = `${baseSlug}-${count}`;
        count++;
    }

    return slug;
};

// Upload image buffer to Cloudinary
const uploadImage = (file, folder) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: `event-platform/${folder}`,
                resource_type: "image"
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        uploadStream.end(file.buffer);
    });
};

// Delete Cloudinary image
const deleteImage = async (publicId) => {
    if (!publicId) return;

    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        console.error("Image deletion failed:", error.message);
    }
};

// Validate event details
const validateEvent = (data) => {
    const {
        name,
        description,
        category,
        date,
        startTime,
        endTime,
        eventType,
        organizerName,
        organizerEmail,
        organizerPhone
    } = data;

    if (
        !name?.trim() ||
        !description?.trim() ||
        !category ||
        !date ||
        !startTime ||
        !endTime ||
        !eventType ||
        !organizerName?.trim() ||
        !organizerEmail?.trim() ||
        !organizerPhone?.trim()
    ) {
        return "Please complete all required fields.";
    }

    if (!/^\d{2}:\d{2}$/.test(startTime) ||
        !/^\d{2}:\d{2}$/.test(endTime)) {
        return "Please enter valid event times.";
    }

    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);

    if (
        startHour > 23 || startMinute > 59 ||
        endHour > 23 || endMinute > 59
    ) {
        return "Invalid event time.";
    }

    if (
        endHour * 60 + endMinute <=
        startHour * 60 + startMinute
    ) {
        return "End time must be after start time.";
    }

    if (!Number.isFinite(new Date(date).getTime())) {
        return "Please enter a valid event date.";
    }

    if (!["online", "offline"].includes(eventType)) {
        return "Invalid event type.";
    }

    if (eventType === "offline" && !data.venue?.trim()) {
        return "Venue is required for offline events.";
    }

    if (
        eventType === "online" &&
        data.meetingLink &&
        !/^https?:\/\//i.test(data.meetingLink)
    ) {
        return "Please enter a valid meeting link.";
    }

    return null;
};

// CREATE EVENT
export const createEvent = async (req, res) => {
    let uploadedBanner;
    let uploadedLogo;

    try {
        const validationError = validateEvent(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const {
            name,
            description,
            category,
            date,
            startTime,
            endTime,
            eventType,
            venue,
            address,
            meetingLink,
            organizerName,
            organizerEmail,
            organizerPhone,
            contactEmail,
            contactPhone
        } = req.body;

        if (req.files?.banner?.[0]) {
            uploadedBanner = await uploadImage(
                req.files.banner[0],
                "banners"
            );
        }

        if (req.files?.logo?.[0]) {
            uploadedLogo = await uploadImage(
                req.files.logo[0],
                "logos"
            );
        }

        const slug = await generateUniqueSlug(name);

        const event = await Event.create({
            organizationId: req.organization._id,

            name: name.trim(),
            slug,
            description: description.trim(),
            category,

            date: new Date(date),
            startTime,
            endTime,

            eventType,
            venue: eventType === "offline" ? venue : "",
            address: eventType === "offline" ? address : "",
            meetingLink: eventType === "online" ? meetingLink : "",

            organizerDetails: {
                name: organizerName.trim(),
                email: organizerEmail.trim().toLowerCase(),
                phone: organizerPhone.trim()
            },

            contactInformation: {
                email: contactEmail || organizerEmail,
                phone: contactPhone || organizerPhone
            },

            banner: uploadedBanner?.secure_url || "",
            bannerPublicId: uploadedBanner?.public_id || "",

            logo: uploadedLogo?.secure_url || "",
            logoPublicId: uploadedLogo?.public_id || "",

            status: "draft"
        });

        return res.status(201).json({
            success: true,
            message: "Event created successfully!",
            event
        });

    } catch (error) {
        await deleteImage(uploadedBanner?.public_id);
        await deleteImage(uploadedLogo?.public_id);

        console.error("Create event error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create event."
        });
    }
};

// GET ALL ORGANIZATION EVENTS
export const getOrganizationEvents = async (req, res) => {
    try {
        const events = await Event.find({
            organizationId: req.organization._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: events.length,
            events
        });

    } catch (error) {
        console.error("Get events error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch events."
        });
    }
};

// GET SINGLE EVENT
export const getEventById = async (req, res) => {
    try {
        const event = await Event.findOne({
            _id: req.params.id,
            organizationId: req.organization._id
        });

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
        return res.status(400).json({
            success: false,
            message: "Invalid event ID."
        });
    }
};

// UPDATE EVENT
export const updateEvent = async (req, res) => {
    let newBanner;
    let newLogo;

    try {
        const event = await Event.findOne({
            _id: req.params.id,
            organizationId: req.organization._id
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        const data = {
            ...event.toObject(),
            ...req.body,
            organizerName:
                req.body.organizerName ?? event.organizerDetails.name,
            organizerEmail:
                req.body.organizerEmail ?? event.organizerDetails.email,
            organizerPhone:
                req.body.organizerPhone ?? event.organizerDetails.phone
        };

        const validationError = validateEvent(data);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        if (req.files?.banner?.[0]) {
            newBanner = await uploadImage(
                req.files.banner[0],
                "banners"
            );
        }

        if (req.files?.logo?.[0]) {
            newLogo = await uploadImage(
                req.files.logo[0],
                "logos"
            );
        }

        const updatedName = req.body.name?.trim() || event.name;

        if (updatedName !== event.name) {
            event.slug = await generateUniqueSlug(
                updatedName,
                event._id
            );
        }

        const fields = [
            "name",
            "description",
            "category",
            "date",
            "startTime",
            "endTime",
            "eventType",
            "venue",
            "address",
            "meetingLink"
        ];

        fields.forEach((field) => {
            if (req.body[field] !== undefined) {
                event[field] = field === "date"
                    ? new Date(req.body[field])
                    : req.body[field];
            }
        });

        if (req.body.organizerName !== undefined ||
            req.body.organizerEmail !== undefined ||
            req.body.organizerPhone !== undefined) {
            event.organizerDetails = {
                name: req.body.organizerName ?? event.organizerDetails.name,
                email: req.body.organizerEmail ?? event.organizerDetails.email,
                phone: req.body.organizerPhone ?? event.organizerDetails.phone
            };
        }

        if (req.body.contactEmail !== undefined) {
            event.contactInformation.email = req.body.contactEmail;
        }

        if (req.body.contactPhone !== undefined) {
            event.contactInformation.phone = req.body.contactPhone;
        }

        if (newBanner) {
            await deleteImage(event.bannerPublicId);
            event.banner = newBanner.secure_url;
            event.bannerPublicId = newBanner.public_id;
        }

        if (newLogo) {
            await deleteImage(event.logoPublicId);
            event.logo = newLogo.secure_url;
            event.logoPublicId = newLogo.public_id;
        }

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Event updated successfully!",
            event
        });

    } catch (error) {
        await deleteImage(newBanner?.public_id);
        await deleteImage(newLogo?.public_id);

        console.error("Update event error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update event."
        });
    }
};

// DELETE EVENT
export const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findOne({
            _id: req.params.id,
            organizationId: req.organization._id
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        // Remove associated cloud images
        await deleteImage(event.bannerPublicId);
        await deleteImage(event.logoPublicId);

        await Event.deleteOne({
            _id: event._id,
            organizationId: req.organization._id
        });

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully."
        });

    } catch (error) {
        console.error("Delete event error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete event."
        });
    }
};

// PUBLISH EVENT
export const publishEvent = async (req, res) => {
    try {
        const event = await Event.findOne({
            _id: req.params.id,
            organizationId: req.organization._id
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        if (event.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled events cannot be published."
            });
        }

        event.status = "published";

        if (event.landingPage) {
            event.landingPage.published = true;
        }

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Event published successfully!",
            event
        });

    } catch (error) {
        console.error("Publish event error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to publish event."
        });
    }
};


// UNPUBLISH EVENT
export const unpublishEvent = async (req, res) => {
    try {
        const event = await Event.findOne({
            _id: req.params.id,
            organizationId: req.organization._id
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        event.status = "draft";

        if (event.landingPage) {
            event.landingPage.published = false;
        }

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Event unpublished successfully!",
            event
        });

    } catch (error) {
        console.error("Unpublish event error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to unpublish event."
        });
    }
};


// CLOSE OR REOPEN REGISTRATIONS
export const updateRegistrationStatus = async (req, res) => {
    try {
        const { closed } = req.body;

        if (typeof closed !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid registration status."
            });
        }

        const event = await Event.findOne({
            _id: req.params.id,
            organizationId: req.organization._id
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        if (event.status === "cancelled" && !closed) {
            return res.status(400).json({
                success: false,
                message: "Registrations cannot be reopened for a cancelled event."
            });
        }

        event.registrationsClosed = closed;

        await event.save();

        return res.status(200).json({
            success: true,
            message: closed
                ? "Registrations closed successfully!"
                : "Registrations reopened successfully!",
            event
        });

    } catch (error) {
        console.error("Update registration status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update registration status."
        });
    }
};
