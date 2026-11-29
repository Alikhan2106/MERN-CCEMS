
import express from "express";

import {
  applyCoordinator,
  getMyCoordinatorApplications,
  getCoordinatorApplications,
  approveCoordinatorApplication,
  rejectCoordinatorApplication,
  createCoordinator,
  removeCoordinator,
} from "../controllers/coordinatorController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Student routes
router.post(
  "/apply",
  protect,
  authorizeRoles("student"),
  applyCoordinator
);

router.get(
  "/my-applications",
  protect,
  authorizeRoles("student"),
  getMyCoordinatorApplications
);

// Admin routes
router.get(
  "/applications",
  protect,
  authorizeRoles("admin"),
  getCoordinatorApplications
);

router.patch(
  "/applications/:applicationId/approve",
  protect,
  authorizeRoles("admin"),
  approveCoordinatorApplication
);

router.patch(
  "/applications/:applicationId/reject",
  protect,
  authorizeRoles("admin"),
  rejectCoordinatorApplication
);

router.post(
  "/create",
  protect,
  authorizeRoles("admin"),
  createCoordinator
);

router.delete(
  "/clubs/:clubId/assign",
  protect,
  authorizeRoles("admin"),
  removeCoordinator
);

export default router;
