
import Registration from "../models/registration.js";
import Event from "../models/event.js";

// Register for an event
export const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const studentId = req.user._id;

    // Check whether event exists
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    // Prevent registration for past events
    if (Number(event.date) < Date.now()) {
      return res.status(400).json({
        message: "Registration is closed for this event",
      });
    }

    // Check existing registration
    const existingRegistration = await Registration.findOne({
      student: studentId,
      event: eventId,
    });

    if (existingRegistration) {
      if (existingRegistration.status === "registered") {
        return res.status(409).json({
          message: "You have already registered for this event",
        });
      }

      // Allow a student to register again after cancellation
      existingRegistration.status = "registered";
      await existingRegistration.save();

      return res.status(200).json({
        message: "Event registration successful",
        registration: existingRegistration,
      });
    }

    const registration = await Registration.create({
      student: studentId,
      event: eventId,
    });

    res.status(201).json({
      message: "Event registration successful",
      registration,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already registered for this event",
      });
    }

    console.error("Registration error:", error);

    res.status(500).json({
      message: "Server error while registering",
    });
  }
};

// Get logged-in student's registrations
export const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({
      student: req.user._id,
      status: "registered",
    })
      .populate("event")
      .sort({ createdAt: -1 });

    res.status(200).json(registrations);
  } catch (error) {
    console.error("Fetch registrations error:", error);

    res.status(500).json({
      message: "Unable to fetch your registrations",
    });
  }
};

//cancell registration 
export const cancelRegistration = async (req, res) => {
  try {
    const { eventId } = req.params;
    const studentId = req.user._id;

    const registration = await Registration.findOne({
      student: studentId,
      event: eventId,
    });

    if (!registration) {
      return res.status(404).json({
        message: "Registration not found",
      });
    }

    if (registration.status === "cancelled") {
      return res.status(400).json({
        message: "This registration is already cancelled",
      });
    }

    registration.status = "cancelled";
    await registration.save();

    return res.status(200).json({
      message: "Event registration cancelled successfully",
      registration,
    });
  } catch (error) {
    console.error("Cancellation error:", error);

    return res.status(500).json({
      message: "Unable to cancel registration",
    });
  }
};

