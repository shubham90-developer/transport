import express from "express";
import {
  createGallery,
  deleteGalleryById,
  getAllGallery,
  galleryById,
  updateGalleryById,
} from "./gallery.controller";
import { upload } from "../../config/cloudinary";

const router = express.Router();

const media = upload.fields([
  { name: "img", maxCount: 1 },
  { name: "video", maxCount: 1 },
]);

router.post("/", media, createGallery);
router.get("/", getAllGallery);
router.get("/:id", galleryById);
router.put("/:id", media, updateGalleryById);
router.delete("/:id", deleteGalleryById);

export const galleryRouter = router;
