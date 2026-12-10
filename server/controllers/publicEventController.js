
import Event from "../models/Event.js";

// GET PUBLIC EVENT BY SLUG
export const getPublicEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      slug: req.params.slug,
      status: "published",
      "landingPage.published": true
    }).select(
  "name slug description category date startTime endTime eventType venue address meetingLink organizerDetails banner logo landingPage registrationFields ticketCategories maxRegistrations registrationCount registrationStartDate registrationEndDate registrationsClosed"
);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event page not found or not published."
      });
    }

    return res.status(200).json({
      success: true,
      event
    });

  } catch (error) {
    console.error("Public event error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load event page."
    });
  }
};
