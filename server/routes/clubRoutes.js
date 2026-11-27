import express from "express";

import {
  createClub,
  getClubs,
  updateClub,
  deleteClub,
} from "../controllers/clubController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: anyone can view clubs
router.get("/", getClubs);

// Admin only: club management
router.post("/add", protect, authorizeRoles("admin"), createClub);
router.put("/update/:id", protect, authorizeRoles("admin"), updateClub);
router.delete("/delete/:id", protect, authorizeRoles("admin"), deleteClub);

export default router;