import express from "express";
import {
  createSlidingText,
  deleteSlidingTextById,
  getAllSlidingText,
  getSlidingTextById,
  updateSlidingTextById,
} from "./slidingText.controller";

const router = express.Router();

router.post("/", createSlidingText);
router.get("/", getAllSlidingText);
router.get("/:id", getSlidingTextById);
router.put("/:id", updateSlidingTextById);
router.delete("/:id", deleteSlidingTextById);

export const slidingTextRouter = router;
