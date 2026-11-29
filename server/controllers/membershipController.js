import mongoose from "mongoose";
import Membership from "../models/membership.js";
import Club from "../models/club.js";
import User from "../models/user.js";

// Join a club
export const joinClub = async (req, res) => {
  try {
    const { clubId } = req.params;
    const studentId = req.user._id;

    const club = await Club.findById(clubId);

    if (!club) {
      return res.status(404).json({
        message: "Club not found",
      });
    }

    const existingMembership = await Membership.findOne({
      student: studentId,
      club: clubId,
    });

    if (existingMembership) {
      if (existingMembership.status === "joined") {
        return res.status(409).json({
          message: "You have already joined this club",
        });
      }

      existingMembership.status = "joined";
      await existingMembership.save();

      return res.status(200).json({
        message: "You have successfully joined the club",
        membership: existingMembership,
      });
    }

    const membership = await Membership.create({
      student: studentId,
      club: clubId,
    });

    return res.status(201).json({
      message: "You have successfully joined the club",
      membership,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already joined this club",
      });
    }

    console.error("Join club error:", error);

    return res.status(500).json({
      message: "Unable to join club",
    });
  }
};

// Get logged-in student's clubs
export const getMyClubs = async (req, res) => {
  try {
    const memberships = await Membership.find({
      student: req.user._id,
      status: "joined",
    })
      .populate("club")
      .sort({ createdAt: -1 });

    // Ignore memberships whose club document no longer exists
    const validMemberships = memberships.filter(
      (membership) => membership.club !== null
    );

    return res.status(200).json(validMemberships);
  } catch (error) {
    console.error("Fetch memberships error:", error);

    return res.status(500).json({
      message: "Unable to fetch your clubs",
    });
  }
};

// Leave a club
export const leaveClub = async (req, res) => {
  try {
    const { clubId } = req.params;

    const membership = await Membership.findOne({
      student: req.user._id,
      club: clubId,
    });

    if (!membership) {
      return res.status(404).json({
        message: "Membership not found",
      });
    }

    if (membership.status === "left") {
      return res.status(400).json({
        message: "You have already left this club",
      });
    }

    membership.status = "left";
    await membership.save();

    return res.status(200).json({
      message: "You have successfully left the club",
    });
  } catch (error) {
    console.error("Leave club error:", error);

    return res.status(500).json({
      message: "Unable to leave club",
    });
  }
};


export const getAllMemberships = async (req, res) => {
  try {
    const {
      search = "",
      clubId = "",
      status = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    // Filter by membership status
    if (status !== "all") {
      if (!["joined", "left"].includes(status)) {
        return res.status(400).json({
          message: "Invalid membership status",
        });
      }

      filter.status = status;
    }

    // Filter by club
    if (clubId) {
      if (!mongoose.Types.ObjectId.isValid(clubId)) {
        return res.status(400).json({
          message: "Invalid club ID",
        });
      }

      filter.club = clubId;
    }

    // Search students and clubs
    if (search.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const [studentIds, clubIds] = await Promise.all([
        User.find({
          $or: [
            { name: regex },
            { email: regex },
            { studentId: regex },
          ],
        }).distinct("_id"),

        Club.find({
          title: regex,
        }).distinct("_id"),
      ]);

      filter.$or = [
        { student: { $in: studentIds } },
        { club: { $in: clubIds } },
      ];
    }

    const [memberships, total, totalMemberships, activeMemberships, leftMemberships, totalClubs] =
      await Promise.all([
        Membership.find(filter)
          .populate("student", "name email studentId")
          .populate("club", "title category")
          .sort({ createdAt: -1 })
          .skip((currentPage - 1) * pageSize)
          .limit(pageSize),

        Membership.countDocuments(filter),
        Membership.countDocuments(),
        Membership.countDocuments({ status: "joined" }),
        Membership.countDocuments({ status: "left" }),
        Club.countDocuments(),
      ]);

    return res.status(200).json({
      memberships,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
      statistics: {
        totalMemberships,
        activeMemberships,
        leftMemberships,
        totalClubs,
      },
    });
  } catch (error) {
    console.error("Admin membership error:", error);

    return res.status(500).json({
      message: "Unable to fetch memberships",
    });
  }
};

