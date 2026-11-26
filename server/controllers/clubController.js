import club from '../models/club.js';

//create club
export const createClub = async (req, res) => {
  try {
    const newClub = await club.create(req.body);

    res.status(201).json({
      message: "club created successfully",
      club: newClub,
    });
  } catch (error) {
    console.error("SERVER ERROR DETAILS:", error);
    res.status(500).json({
      message: "Fill all the Fields Correctly",
      error: error.message,
    });
  }
};

//get all clubs
export const getClubs = async (req, res) => {
    try{
      const {search, category} = req.query;
      

      const filter = {};

      if (search) {
        filter.title = { $regex: search, $options: 'i'};
      }

      if (category) {
        filter.category = category;
      }
      
        const clubs = await club.find(filter).sort({ createdAt: -1 });
        res.json(clubs);
    } catch (error) {
        res.status(500).json({ message: "server error2",error });
    }
};

// Update club
export const updateClub = async (req, res) => {
  try {
    const updated = await club.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated) {
      return res.status(404).json({
        message: "club not found",
      });
    }

    res.status(200).json({
      message: "club updated successfully",
      club: updated,
    });
  } catch (error) {
    console.error("UPDATE club ERROR:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid club ID",
      });
    }

    res.status(500).json({
      message: "Failed to update club",
      error: error.message,
    });
  }
};

//Delete club
export const deleteClub = async (req, res) => {
  try {
    const deleted = await club.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        message: "club not found",
      });
    }

    res.json({
      message: "club deleted successfully",
    });
  } catch (error) {
    console.error("DELETE club ERROR:", error);

    res.status(500).json({
      message: "Failed to delete club",
      error: error.message,
    });
  }
};
