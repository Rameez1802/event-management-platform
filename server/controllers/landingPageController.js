
import Event from "../models/Event.js";

// GET LANDING PAGE
export const getLandingPage = async (req, res) => {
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
            landingPage: event.landingPage
        });

    } catch (error) {
        console.error("Get landing page error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch landing page."
        });
    }
};

// UPDATE LANDING PAGE
export const updateLandingPage = async (req, res) => {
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

        const {
            theme,
            primaryColor,
            secondaryColor,
            backgroundColor,
            textColor,
            fontFamily,
            buttonStyle,
            heroStyle,
            sections
        } = req.body;

        const allowedThemes = ["modern", "minimal", "dark"];

        if (theme !== undefined && !allowedThemes.includes(theme)) {
            return res.status(400).json({
                success: false,
                message: "Invalid landing page theme."
            });
        }

        const isValidColor = (color) =>
            typeof color === "string" &&
            /^#[0-9A-Fa-f]{6}$/.test(color);

        if (
            primaryColor !== undefined &&
            !isValidColor(primaryColor)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid primary color."
            });
        }

        if (
            secondaryColor !== undefined &&
            !isValidColor(secondaryColor)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid secondary color."
            });
        }

        const colorFields = {
            backgroundColor,
            textColor
        };

        for (const [field, value] of Object.entries(colorFields)) {
            if (value !== undefined && !isValidColor(value)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid ${field}.`
                });
            }
        }

        const allowedFonts = [
            "Inter",
            "Roboto",
            "Poppins",
            "Open Sans"
        ];

        const allowedButtonStyles = [
            "rounded",
            "square",
            "pill"
        ];

        const allowedHeroStyles = [
            "solid",
            "gradient"
        ];

        if (fontFamily !== undefined && !allowedFonts.includes(fontFamily)) {
            return res.status(400).json({
                success: false,
                message: "Invalid font family."
            });
        }

        if (
            buttonStyle !== undefined &&
            !allowedButtonStyles.includes(buttonStyle)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid button style."
            });
        }

        if (
            heroStyle !== undefined &&
            !allowedHeroStyles.includes(heroStyle)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid hero style."
            });
        }

        if (sections !== undefined) {
            const allowedTypes = [
                "about",
                "schedule",
                "speakers",
                "sponsors",
                "faq",
                "venue"
            ];

            if (
                !Array.isArray(sections) ||
                sections.length > 20 ||
                sections.some((section, index) =>
                    !allowedTypes.includes(section.type) ||
                    typeof section.title !== "string" ||
                    typeof section.content !== "string" ||
                    typeof section.visible !== "boolean" ||
                    !Number.isInteger(section.order) ||
                    section.order < 0 ||
                    section.order >= sections.length ||
                    ![section.title, section.content].every(
                        value => value.length <= 10000
                    )
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid landing page sections."
                });
            }
        }

        const current = event.landingPage;

        if (theme !== undefined) current.theme = theme;
        if (primaryColor !== undefined) {
            current.primaryColor = primaryColor;
        }
        if (secondaryColor !== undefined) {
            current.secondaryColor = secondaryColor;
        }

        if (backgroundColor !== undefined) {
            current.backgroundColor = backgroundColor;
        }

        if (textColor !== undefined) {
            current.textColor = textColor;
        }

        if (fontFamily !== undefined) {
            current.fontFamily = fontFamily;
        }

        if (buttonStyle !== undefined) {
            current.buttonStyle = buttonStyle;
        }

        if (heroStyle !== undefined) {
            current.heroStyle = heroStyle;
        }
        if (sections !== undefined) {
            current.sections = sections;
        }

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Landing page saved successfully!",
            landingPage: event.landingPage
        });

    } catch (error) {
        console.error("Update landing page error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save landing page."
        });
    }
};

// PUBLISH LANDING PAGE
export const publishLandingPage = async (req, res) => {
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

        event.landingPage.published = true;
        event.status = "published";

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Landing page published successfully!",
            landingPage: event.landingPage
        });

    } catch (error) {
        console.error("Publish landing page error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to publish landing page."
        });
    }
};
