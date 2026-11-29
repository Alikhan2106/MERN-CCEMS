
import express from "express";

import {
  joinClub,
  getMyClubs,
  getMyMembershipRequests,
  leaveClub,
  getAllMemberships,
  getCoordinatorRequests,
  approveMembership,
  rejectMembership,
  getCoordinatorMembers,
} from "../controllers/membershipController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Student routes
router.post(
  "/:clubId",
  protect,
  authorizeRoles("student"),
  joinClub
);

router.get(
  "/my",
  protect,
  authorizeRoles("student"),
  getMyClubs
);

router.get(
  "/my-requests",
  protect,
  authorizeRoles("student"),
  getMyMembershipRequests
);

router.patch(
  "/:clubId/leave",
  protect,
  authorizeRoles("student"),
  leaveClub
);

// Coordinator routes
router.get(
  "/coordinator/requests",
  protect,
  authorizeRoles("clubCoordinator"),
  getCoordinatorRequests
);

router.get(
  "/coordinator/members",
  protect,
  authorizeRoles("clubCoordinator"),
  getCoordinatorMembers
);

router.patch(
  "/coordinator/:membershipId/approve",
  protect,
  authorizeRoles("clubCoordinator"),
  approveMembership
);

router.patch(
  "/coordinator/:membershipId/reject",
  protect,
  authorizeRoles("clubCoordinator"),
  rejectMembership
);

// Admin: Read-only membership overview
router.get(
  "/admin",
  protect,
  authorizeRoles("admin"),
  getAllMemberships
);

export default router;
