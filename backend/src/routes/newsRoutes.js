
import express from "express";
import upload from "../middlewares/upload.js";

import {
  createNews,
  getNews,
  getNewsBySlug,
  updateNews,
  getNewsById,
  getAllNewsByCategory,
  getAllNewsByAuthorId,
  deleteNews,
  autoSaveNews,
  increaseView,
  getTrendingNews,
  getPopularNews,
  getVideoNews,
  getMostSharedNews,
  increaseShare,
  previousNextNews,
  getLiveStatus,
  getAllDraftNews,
  searchNews,
  getScheduleNews,
  getMostViewedLast24Hours,
  shareNews,
  getOgImage,
} from "../controllers/newsController.js";

const router = express.Router();

// Create and update
router.post("/saveNews", upload.single("thumbnail"), createNews);
router.post("/updateNews", upload.single("thumbnail"), updateNews);
router.post("/auto-save", upload.single("thumbnail"), autoSaveNews);

// News listing
router.get("/getAllNews", getNews);
router.get("/getAllDraftNews", getAllDraftNews);
router.get("/getScheduleNews", getScheduleNews);
router.get("/category/:categoryId", getAllNewsByCategory);
router.get("/slug/:slug", getNewsBySlug);
router.get("/id/:id", getNewsById);
router.get("/getAllNewsByAuthorId/:authorId", getAllNewsByAuthorId);

// News actions
router.delete("/deleteNews/:id", deleteNews);
router.post("/view/:id", increaseView);
router.post("/share/:id", increaseShare);
router.get("/share/:slug", shareNews);
router.get("/og-image/:filename", getOgImage);
router.get("/previous-next/:id", previousNextNews);

// News categories
router.get("/trending", getTrendingNews);
router.get("/popular", getPopularNews);
router.get("/videos", getVideoNews);
router.get("/most-shared", getMostSharedNews);

// Other
router.get("/live", getLiveStatus);
router.get("/search", searchNews);
router.get(
  "/mostViewedLast24Hours",
  getMostViewedLast24Hours
);

export default router;
