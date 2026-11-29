
import mongoose from "mongoose";
import Membership from "../models/membership.js";
import Club from "../models/club.js";
import User from "../models/user.js";

// Student: Request to join a club
export const joinClub = async (req, res) => {
  try {
    const { clubId } = req.params;
    const studentId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(clubId)) {
      return res.status(400).json({ message: "Invalid club ID" });
    }

    const club = await Club.findById(clubId);

    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }

    if (club.coordinator?.toString() === studentId.toString()) {
      return res.status(409).json({
        message: "You are already the coordinator of this club",
      });
    }

    const existingMembership = await Membership.findOne({
      student: studentId,
      club: clubId,
    });

    if (existingMembership) {
      if (existingMembership.status === "joined") {
        return res.status(409).json({
          message: "You are already a member of this club",
        });
      }

      if (existingMembership.status === "pending") {
        return res.status(409).json({
          message: "Your membership request is already pending",
        });
      }

      // Allow a student to apply again after rejection or leaving.
      existingMembership.status = "pending";
      await existingMembership.save();

      return res.status(200).json({
        message: "Your club membership request has been submitted",
        membership: existingMembership,
      });
    }

    const membership = await Membership.create({
      student: studentId,
      club: clubId,
      status: "pending",
    });

    return res.status(201).json({
      message: "Your club membership request has been submitted",
      membership,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A membership request already exists",
      });
    }

    console.error("Join club error:", error);

    return res.status(500).json({
      message: "Unable to submit club membership request",
    });
  }
};

// Student: Get only joined clubs (preserves existing dashboard behavior)
// Student: Get all club memberships and their statuses
export const getMyClubs = async (req, res) => {
  try {
    const memberships = await Membership.find({
      student: req.user._id,
    })
      .populate("club", "title category image description")
      .sort({ updatedAt: -1 });

    const validMemberships = memberships.filter(
      (membership) => membership.club !== null
    );

    return res.status(200).json(validMemberships);
  } catch (error) {
    console.error("Fetch memberships error:", error);

    return res.status(500).json({
      message: "Unable to fetch your memberships",
    });
  }
};

// Student: Get all membership requests and their statuses
export const getMyMembershipRequests = async (req, res) => {
  try {
    const memberships = await Membership.find({
      student: req.user._id,
    })
      .populate("club", "title category image description")
      .sort({ updatedAt: -1 });

    const validMemberships = memberships.filter(
      (membership) => membership.club !== null
    );

    return res.status(200).json(validMemberships);
  } catch (error) {
    console.error("Fetch membership requests error:", error);

    return res.status(500).json({
      message: "Unable to fetch your membership requests",
    });
  }
};

// Student: Leave a club
export const leaveClub = async (req, res) => {
  try {
    const { clubId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(clubId)) {
      return res.status(400).json({ message: "Invalid club ID" });
    }

    const membership = await Membership.findOne({
      student: req.user._id,
      club: clubId,
    });

    if (!membership || membership.status !== "joined") {
      return res.status(404).json({
        message: "Active club membership not found",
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

// Coordinator: Get pending requests for their assigned club
export const getCoordinatorRequests = async (req, res) => {
  try {
    const club = await Club.findOne({
      coordinator: req.user._id,
    });

    if (!club) {
      return res.status(404).json({
        message: "You are not assigned to any club",
      });
    }

    const requests = await Membership.find({
      club: club._id,
      status: "pending",
    })
      .populate("student", "name email studentId")
      .populate("club", "title category")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      club,
      requests,
    });
  } catch (error) {
    console.error("Coordinator requests error:", error);

    return res.status(500).json({
      message: "Unable to fetch membership requests",
    });
  }
};

// Coordinator: Approve a membership request
export const approveMembership = async (req, res) => {
  try {
    const { membershipId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(membershipId)) {
      return res.status(400).json({
        message: "Invalid membership ID",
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

    const membership = await Membership.findOneAndUpdate(
      {
        _id: membershipId,
        club: club._id,
        status: "pending",
      },
      {
        $set: { status: "joined" },
      },
      { new: true }
    )
      .populate("student", "name email studentId")
      .populate("club", "title category");

    if (!membership) {
      return res.status(404).json({
        message: "Pending membership request not found",
      });
    }

    return res.status(200).json({
      message: "Membership request approved successfully",
      membership,
    });
  } catch (error) {
    console.error("Approve membership error:", error);

    return res.status(500).json({
      message: "Unable to approve membership request",
    });
  }
};

// Coordinator: Reject a membership request
export const rejectMembership = async (req, res) => {
  try {
    const { membershipId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(membershipId)) {
      return res.status(400).json({
        message: "Invalid membership ID",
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

    const membership = await Membership.findOneAndUpdate(
      {
        _id: membershipId,
        club: club._id,
        status: "pending",
      },
      {
        $set: { status: "rejected" },
      },
      { new: true }
    )
      .populate("student", "name email studentId")
      .populate("club", "title category");

    if (!membership) {
      return res.status(404).json({
        message: "Pending membership request not found",
      });
    }

    return res.status(200).json({
      message: "Membership request rejected",
      membership,
    });
  } catch (error) {
    console.error("Reject membership error:", error);

    return res.status(500).json({
      message: "Unable to reject membership request",
    });
  }
};

// Coordinator: Get approved members of their assigned club
export const getCoordinatorMembers = async (req, res) => {
  try {
    const club = await Club.findOne({
      coordinator: req.user._id,
    });

    if (!club) {
      return res.status(404).json({
        message: "You are not assigned to any club",
      });
    }

    const members = await Membership.find({
      club: club._id,
      status: "joined",
    })
      .populate("student", "name email studentId")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      club,
      members,
    });
  } catch (error) {
    console.error("Coordinator members error:", error);

    return res.status(500).json({
      message: "Unable to fetch club members",
    });
  }
};

// Admin: View memberships only (no approval/rejection actions)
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

    if (status !== "all") {
      if (!["pending", "joined", "rejected", "left"].includes(status)) {
        return res.status(400).json({
          message: "Invalid membership status",
        });
      }

      filter.status = status;
    }

    if (clubId) {
      if (!mongoose.Types.ObjectId.isValid(clubId)) {
        return res.status(400).json({
          message: "Invalid club ID",
        });
      }

      filter.club = clubId;
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      const [studentIds, clubIds] = await Promise.all([
        User.find({
          $or: [
            { name: regex },
            { email: regex },
            { studentId: regex },
          ],
        }).distinct("_id"),

        Club.find({ title: regex }).distinct("_id"),
      ]);

      filter.$or = [
        { student: { $in: studentIds } },
        { club: { $in: clubIds } },
      ];
    }

    const [
      memberships,
      total,
      totalMemberships,
      pendingMemberships,
      activeMemberships,
      rejectedMemberships,
      leftMemberships,
      totalClubs,
    ] = await Promise.all([
      Membership.find(filter)
        .populate("student", "name email studentId")
        .populate("club", "title category")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize),

      Membership.countDocuments(filter),
      Membership.countDocuments(),
      Membership.countDocuments({ status: "pending" }),
      Membership.countDocuments({ status: "joined" }),
      Membership.countDocuments({ status: "rejected" }),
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
        pendingMemberships,
        activeMemberships,
        rejectedMemberships,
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
