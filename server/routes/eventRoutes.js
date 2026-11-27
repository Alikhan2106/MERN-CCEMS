import express from "express";

import {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent,
} from "../controllers/eventController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: anyone can view events
router.get("/", getEvents);

// Admin only: event management
router.post("/add", protect, authorizeRoles("admin"), createEvent);
router.put("/update/:id", protect, authorizeRoles("admin"), updateEvent);
router.delete("/delete/:id", protect, authorizeRoles("admin"), deleteEvent);

export default router;