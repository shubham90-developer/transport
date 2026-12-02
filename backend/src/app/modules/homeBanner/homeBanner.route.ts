import express from "express";
import {
  createHomeBanner,
  deleteHomeBannerById,
  getAllHomeBanner,
  homeBannerById,
  updateHomeBannerById,
} from "./homeBanner.controller";
import { upload } from "../../config/cloudinary";

const router = express.Router();

const media = upload.fields([
  { name: "bgImage", maxCount: 1 },
  { name: "bgVideo", maxCount: 1 },
]);

router.post("/", media, createHomeBanner);
router.get("/", getAllHomeBanner);
router.get("/:id", homeBannerById);
router.put("/:id", media, updateHomeBannerById);
router.delete("/:id", deleteHomeBannerById);

export const homeBannerRouter = router;
