
import express from "express";

import {
  registerForEvent,
  getMyRegistrations,
} from "../controllers/registrationController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Register for an event
router.post(
  "/:eventId",
  protect,
  authorizeRoles("student"),
  registerForEvent
);

// Get logged-in student's registrations
router.get(
  "/my",
  protect,
  authorizeRoles("student"),
  getMyRegistrations
);

export default router;
