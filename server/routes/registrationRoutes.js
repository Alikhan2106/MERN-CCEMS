
import express from "express";

import {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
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


// Cancel a registration
router.patch(
  "/:eventId/cancel",
  protect,
  authorizeRoles("student"),
  cancelRegistration
);


export default router;
