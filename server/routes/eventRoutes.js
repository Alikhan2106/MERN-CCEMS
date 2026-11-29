
import express from "express";

import {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent,
  createCoordinatorEvent,
  getCoordinatorEvents,
  updateCoordinatorEvent,
  deleteCoordinatorEvent,
} from "../controllers/eventController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: View events
router.get("/", getEvents);

// Coordinator: Manage events for assigned club only
router.get(
  "/coordinator/my-events",
  protect,
  authorizeRoles("clubCoordinator"),
  getCoordinatorEvents
);

router.post(
  "/coordinator/add",
  protect,
  authorizeRoles("clubCoordinator"),
  createCoordinatorEvent
);

router.put(
  "/coordinator/update/:id",
  protect,
  authorizeRoles("clubCoordinator"),
  updateCoordinatorEvent
);

router.delete(
  "/coordinator/delete/:id",
  protect,
  authorizeRoles("clubCoordinator"),
  deleteCoordinatorEvent
);

// Admin: Manage all events
router.post(
  "/add",
  protect,
  authorizeRoles("admin"),
  createEvent
);

router.put(
  "/update/:id",
  protect,
  authorizeRoles("admin"),
  updateEvent
);

router.delete(
  "/delete/:id",
  protect,
  authorizeRoles("admin"),
  deleteEvent
);

export default router;
