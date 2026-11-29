
import mongoose from "mongoose";
import event from "../models/event.js";
import Club from "../models/club.js";

// Admin: Create an event
export const createEvent = async (req, res) => {
  try {
    const newEvent = await event.create(req.body);

    return res.status(201).json({
      message: "Event created successfully",
      event: newEvent,
    });
  } catch (error) {
    console.error("CREATE EVENT ERROR:", error);

    return res.status(500).json({
      message: "Fill all the fields correctly",
      error: error.message,
    });
  }
};

// Public: Get all events
export const getEvents = async (req, res) => {
  try {
    const { search, category, clubId } = req.query;

    const filter = {};

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    if (category) {
      filter.category = category;
    }

    if (clubId) {
      if (!mongoose.Types.ObjectId.isValid(clubId)) {
        return res.status(400).json({
          message: "Invalid club ID",
        });
      }

      filter.club = clubId;
    }

    const events = await event.find(filter).sort({ createdAt: -1 });

    return res.status(200).json(events);
  } catch (error) {
    console.error("GET EVENTS ERROR:", error);

    return res.status(500).json({
      message: "Unable to fetch events",
    });
  }
};

// Admin: Update any event
export const updateEvent = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }
    const updated = await event.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({
      message: "Event updated successfully",
      event: updated,
    });
  } catch (error) {
    console.error("UPDATE EVENT ERROR:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid Event ID",
      });
    }

    return res.status(500).json({
      message: "Failed to update event",
      error: error.message,
    });
  }
};

// Admin: Delete any event
export const deleteEvent = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }
    const deleted = await event.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("DELETE EVENT ERROR:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid Event ID",
      });
    }

    return res.status(500).json({
      message: "Failed to delete event",
      error: error.message,
    });
  }
};

// Coordinator: Create event for assigned club only
export const createCoordinatorEvent = async (req, res) => {
  try {
    const club = await Club.findOne({
      coordinator: req.user._id,
    });

    if (!club) {
      return res.status(403).json({
        message: "You are not assigned to any club",
      });
    }

    // Never accept a club ID from the coordinator's request body.
    const newEvent = await event.create({
      ...req.body,
      club: club._id,
    });

    return res.status(201).json({
      message: "Club event created successfully",
      event: newEvent,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Please provide valid event details",
        error: error.message,
      });
    }

    return res.status(500).json({
      message: "Unable to create club event",
    });
  }
};

// Coordinator: Get events belonging to assigned club
export const getCoordinatorEvents = async (req, res) => {
  try {
    const club = await Club.findOne({
      coordinator: req.user._id,
    });

    if (!club) {
      return res.status(403).json({
        message: "You are not assigned to any club",
      });
    }

    const events = await event.find({
      club: club._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      club,
      events,
    });
  } catch (error) {
    console.error("COORDINATOR GET EVENTS ERROR:", error);

    return res.status(500).json({
      message: "Unable to fetch your club events",
    });
  }
};

// Coordinator: Update events belonging to assigned club only
export const updateCoordinatorEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const club = await Club.findOne({
      coordinator: req.user._id,
    });

    if (!club) {
      return res.status(403).json({
        message: "You are not assigned to any club",
      });
    }

    // Only allow editable event fields.
    // The coordinator cannot change the event's club.
    const allowedFields = [
      "title",
      "description",
      "date",
      "category",
      "image",
      "venue",
      "Fees",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No valid event fields provided",
      });
    }

    const updated = await event.findOneAndUpdate(
      {
        _id: id,
        club: club._id,
      },
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated) {
      return res.status(404).json({
        message: "Event not found in your assigned club",
      });
    }

    return res.status(200).json({
      message: "Club event updated successfully",
      event: updated,
    });
  } catch (error) {
    console.error("COORDINATOR UPDATE EVENT ERROR:", error);

    return res.status(500).json({
      message: "Unable to update club event",
      error: error.message,
    });
  }
};

// Coordinator: Delete events belonging to assigned club only
export const deleteCoordinatorEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const club = await Club.findOne({
      coordinator: req.user._id,
    });

    if (!club) {
      return res.status(403).json({
        message: "You are not assigned to any club",
      });
    }

    const deleted = await event.findOneAndDelete({
      _id: id,
      club: club._id,
    });

    if (!deleted) {
      return res.status(404).json({
        message: "Event not found in your assigned club",
      });
    }

    return res.status(200).json({
      message: "Club event deleted successfully",
    });
  } catch (error) {
    console.error("COORDINATOR DELETE EVENT ERROR:", error);

    return res.status(500).json({
      message: "Unable to delete club event",
    });
  }
};
