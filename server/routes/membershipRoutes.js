
import express from "express";

import {
  joinClub,
  getMyClubs,
  leaveClub,
  getAllMemberships,
} from "../controllers/membershipController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Join a club
router.post(
  "/:clubId",
  protect,
  authorizeRoles("student"),
  joinClub
);

// Get student's joined clubs
router.get(
  "/my",
  protect,
  authorizeRoles("student"),
  getMyClubs
);
router.patch(
  "/:clubId/leave",
  protect,
  authorizeRoles("student"),
  leaveClub
);
router.get(
  "/admin",
  protect,
  authorizeRoles("admin"),
  getAllMemberships
);

export default router;
