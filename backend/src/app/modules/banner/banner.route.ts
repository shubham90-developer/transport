import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createBanner,
  deleteBanner,
  getAllBanners,
  getBannerById,
  updateBanner,
} from "./banner.controller";

const router = express.Router();

router.post("/", upload.single("img"), createBanner);
router.get("/", getAllBanners);
router.get("/:id", getBannerById);
router.put("/:id", upload.single("img"), updateBanner);
router.delete("/:id", deleteBanner);

export const bannerRouter = router;
