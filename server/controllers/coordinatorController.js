
import mongoose from "mongoose";
import User from "../models/user.js";
import Club from "../models/club.js";
import CoordinatorApplication from "../models/coordinatorApplication.js";
import bcrypt from "bcryptjs";

// STUDENT: Apply to become a club coordinator
export const applyCoordinator = async (req, res) => {
    try {
        const { clubId } = req.body;
        const studentId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            return res.status(400).json({
                message: "Invalid club ID",
            });
        }

        const club = await Club.findById(clubId);

        if (!club) {
            return res.status(404).json({
                message: "Club not found",
            });
        }

        const existingAssignment = await Club.findOne({
            coordinator: studentId,
        });

        if (existingAssignment) {
            return res.status(409).json({
                message: "You are already a coordinator",
            });
        }

        const existingApplication = await CoordinatorApplication.findOne({
            student: studentId,
            club: clubId,
        });

        if (existingApplication?.status === "pending") {
            return res.status(409).json({
                message: "Your application is already pending",
            });
        }

        if (existingApplication?.status === "approved") {
            return res.status(409).json({
                message: "Your application has already been approved",
            });
        }

        // Reuse rejected application instead of creating duplicates
        if (existingApplication) {
            existingApplication.status = "pending";
            existingApplication.reviewedBy = null;
            existingApplication.reviewedAt = null;
            existingApplication.rejectionReason = "";

            await existingApplication.save();

            return res.status(200).json({
                message: "Coordinator application resubmitted",
                application: existingApplication,
            });
        }

        const application = await CoordinatorApplication.create({
            student: studentId,
            club: clubId,
        });

        return res.status(201).json({
            message: "Coordinator application submitted successfully",
            application,
        });
    } catch (error) {
        console.error("COORDINATOR APPLICATION ERROR:", error);

        return res.status(500).json({
            message: "Unable to submit application",
        });
    }
};

// STUDENT: View own coordinator applications
export const getMyCoordinatorApplications = async (req, res) => {
    try {
        const applications = await CoordinatorApplication.find({
            student: req.user._id,
        })
            .populate("club", "title category image")
            .sort({ createdAt: -1 });

        return res.status(200).json(applications);
    } catch (error) {
        console.error("MY APPLICATIONS ERROR:", error);

        return res.status(500).json({
            message: "Unable to fetch applications",
        });
    }
};

// ADMIN: View all coordinator applications
export const getCoordinatorApplications = async (req, res) => {
    try {
        const { status = "all" } = req.query;

        const filter = {};

        if (status !== "all") {
            if (!["pending", "approved", "rejected"].includes(status)) {
                return res.status(400).json({
                    message: "Invalid application status",
                });
            }

            filter.status = status;
        }

        const applications = await CoordinatorApplication.find(filter)
            .populate("student", "name email studentId role")
            .populate("club", "title category coordinator")
            .populate({
                path: "reviewedBy",
                select: "name email",
            })
            .sort({ createdAt: -1 });

        return res.status(200).json(applications);
    } catch (error) {
        console.error("ADMIN APPLICATION ERROR:", error);

        return res.status(500).json({
            message: "Unable to fetch coordinator applications",
        });
    }
};

// ADMIN: Approve application

export const approveCoordinatorApplication = async (req, res) => {
    try {
        const { applicationId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            return res.status(400).json({
                message: "Invalid application ID",
            });
        }

        const application = await CoordinatorApplication.findById(
            applicationId
        );

        if (!application) {
            return res.status(404).json({
                message: "Application not found",
            });
        }

        if (application.status !== "pending") {
            return res.status(400).json({
                message: "Application is not pending",
            });
        }

        const student = await User.findById(application.student);

        if (!student || student.role !== "student") {
            return res.status(400).json({
                message: "Applicant is not an eligible student",
            });
        }

        const existingAssignment = await Club.findOne({
            coordinator: student._id,
        });

        if (existingAssignment) {
            return res.status(409).json({
                message: "Student already coordinates another club",
            });
        }

        const club = await Club.findById(application.club);

        if (!club) {
            return res.status(404).json({
                message: "Requested club no longer exists",
            });
        }

        // Atomically claim the club only if it has no coordinator.
        const assignedClub = await Club.findOneAndUpdate(
            {
                _id: club._id,
                coordinator: null,
            },
            {
                $set: { coordinator: student._id },
            },
            { new: true }
        );

        if (!assignedClub) {
            return res.status(409).json({
                message: "This club already has a coordinator",
            });
        }

        // Change the user's role only if they are still a student.
        const updatedStudent = await User.findOneAndUpdate(
            {
                _id: student._id,
                role: "student",
            },
            {
                $set: { role: "clubCoordinator" },
            },
            { new: true }
        );

        if (!updatedStudent) {
            await Club.updateOne(
                { _id: club._id, coordinator: student._id },
                { $set: { coordinator: null } }
            );

            return res.status(409).json({
                message: "Student role changed. Approval cancelled.",
            });
        }

        // Approve only if the application is still pending.
        const approvedApplication =
            await CoordinatorApplication.findOneAndUpdate(
                {
                    _id: applicationId,
                    status: "pending",
                },
                {
                    $set: {
                        status: "approved",
                        reviewedBy: req.user._id,
                        reviewedAt: new Date(),
                    },
                },
                { new: true }
            );

        if (!approvedApplication) {
            await Club.updateOne(
                { _id: club._id, coordinator: student._id },
                { $set: { coordinator: null } }
            );

            await User.updateOne(
                { _id: student._id, role: "clubCoordinator" },
                { $set: { role: "student" } }
            );

            return res.status(409).json({
                message: "Application changed. Approval cancelled.",
            });
        }

        return res.status(200).json({
            message: "Coordinator application approved successfully",
            application: approvedApplication,
            coordinator: {
                id: updatedStudent._id,
                name: updatedStudent.name,
                email: updatedStudent.email,
            },
            club: {
                id: assignedClub._id,
                title: assignedClub.title,
            },
        });
    } catch (error) {
        console.error("APPROVE COORDINATOR ERROR:", error);

        return res.status(500).json({
            message: "Unable to approve application",
        });
    }
};


// ADMIN: Reject application
export const rejectCoordinatorApplication = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { reason = "" } = req.body;

        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            return res.status(400).json({
                message: "Invalid application ID",
            });
        }

        const application = await CoordinatorApplication.findById(
            applicationId
        );

        if (!application) {
            return res.status(404).json({
                message: "Application not found",
            });
        }

        if (application.status !== "pending") {
            return res.status(400).json({
                message: "Only pending applications can be rejected",
            });
        }

        application.status = "rejected";
        application.reviewedBy = req.user._id;
        application.reviewedAt = new Date();
        application.rejectionReason = String(reason).trim();

        await application.save();

        return res.status(200).json({
            message: "Coordinator application rejected",
            application,
        });
    } catch (error) {
        console.error("REJECT COORDINATOR ERROR:", error);

        return res.status(500).json({
            message: "Unable to reject application",
        });
    }
};

// ADMIN: Directly create coordinator account and assign club

export const createCoordinator = async (req, res) => {
    try {
        const { name, email, password, studentId, clubId } = req.body;

        if (!name || !email || !password || !clubId) {
            return res.status(400).json({
                message: "Name, email, password and club are required",
            });
        }

        if (password.length < 12) {
            return res.status(400).json({
                message: "Password must contain at least 12 characters",
            });
        }

        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            return res.status(400).json({
                message: "Invalid club ID",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const club = await Club.findById(clubId);

        if (!club) {
            return res.status(404).json({
                message: "Club not found",
            });
        }

        if (club.coordinator) {
            return res.status(409).json({
                message: "This club already has a coordinator",
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: normalizedEmail },
                ...(studentId?.trim()
                    ? [{ studentId: studentId.trim() }]
                    : []),
            ],
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email or Student ID already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const coordinator = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            studentId: studentId?.trim() || undefined,
            role: "clubCoordinator",
        });

        // Atomically assign the club if it is still unassigned.
        const assignedClub = await Club.findOneAndUpdate(
            {
                _id: clubId,
                coordinator: null,
            },
            {
                $set: { coordinator: coordinator._id },
            },
            { new: true }
        );

        if (!assignedClub) {
            await User.findByIdAndDelete(coordinator._id);

            return res.status(409).json({
                message: "Another coordinator was assigned to this club",
            });
        }

        return res.status(201).json({
            message: "Coordinator created and assigned successfully",
            coordinator: {
                id: coordinator._id,
                name: coordinator.name,
                email: coordinator.email,
                role: coordinator.role,
            },
            club: {
                id: assignedClub._id,
                title: assignedClub.title,
            },
        });
    } catch (error) {
        console.error("CREATE COORDINATOR ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email, Student ID or coordinator assignment already exists",
            });
        }

        return res.status(500).json({
            message: "Unable to create coordinator",
        });
    }
};


// ADMIN: Remove coordinator from a club

export const removeCoordinator = async (req, res) => {
    try {
        const { clubId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            return res.status(400).json({
                message: "Invalid club ID",
            });
        }

        // Remove assignment only if a coordinator is currently assigned.
        const club = await Club.findOneAndUpdate(
            {
                _id: clubId,
                coordinator: { $ne: null },
            },
            {
                $set: { coordinator: null },
            },
            { new: false }
        );

        if (!club) {
            return res.status(404).json({
                message: "Club not found or no coordinator assigned",
            });
        }

        const coordinatorId = club.coordinator;

        // Check whether the coordinator has another assignment.
        const otherAssignment = await Club.findOne({
            coordinator: coordinatorId,
        });

        if (!otherAssignment) {
            await User.updateOne(
                {
                    _id: coordinatorId,
                    role: "clubCoordinator",
                },
                {
                    $set: { role: "student" },
                }
            );
        }

        return res.status(200).json({
            message: "Coordinator removed successfully",
        });
    } catch (error) {
        console.error("REMOVE COORDINATOR ERROR:", error);

        return res.status(500).json({
            message: "Unable to remove coordinator",
        });
    }
};

