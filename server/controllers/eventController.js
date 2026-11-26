import event from '../models/event.js';

//create event
export const createEvent = async (req, res) => {
  try {
    const newEvent = await event.create(req.body);

    res.status(201).json({
      message: "event created successfully",
      event: newEvent,
    });
  } catch (error) {
    console.error("SERVER ERROR DETAILS:", error);
    res.status(500).json({
      message: "Fill all the Fields Correctly",
      error: error.message,
    });
  }
};

//get all events
export const getEvents = async (req, res) => {
    try{
      const {search, category} = req.query;
      

      const filter = {};

      if (search) {
        filter.title = { $regex: search, $options: 'i'};
      }

      if (category) {
        filter.category = category;
      }
      
        const events = await event.find(filter).sort({ createdAt: -1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: "server error2",error });
    }
};

// Update event
export const updateEvent = async (req, res) => {
  try {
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

    res.status(200).json({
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

    res.status(500).json({
      message: "Failed to update Event",
      error: error.message,
    });
  }
};

//Delete Event
export const deleteEvent = async (req, res) => {
  try {
    const deleted = await event.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    res.json({
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("DELETE EVENT ERROR:", error);

    res.status(500).json({
      message: "Failed to delete event",
      error: error.message,
    });
  }
};
