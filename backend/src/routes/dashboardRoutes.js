
import express from "express";
import {
  getAdminDashboard,
  getEditorDashboard,
  getCorrespondenceDashboard,
  getSubscriberDashboard,
} from "../controllers/dashboardController.js";

import {
  verifyUser,
  verifySubscriber,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/admin", verifyUser, getAdminDashboard);

router.get("/editor", verifyUser, getEditorDashboard);

router.get(
  "/correspondence",
  verifyUser,
  getCorrespondenceDashboard
);

router.get(
  "/subscriber",
  verifySubscriber,
  getSubscriberDashboard
);

export default router;
