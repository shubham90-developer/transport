import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createTestimonial,
  deleteTestimonialById,
  getAllTestimonials,
  getTestimonialById,
  updateTestimonialById,
} from "./testimonials.controller";

const router = express.Router();

router.post("/", upload.single("img"), createTestimonial);
router.get("/", getAllTestimonials);
router.get("/:id", getTestimonialById);
router.put("/:id", upload.single("img"), updateTestimonialById);
router.delete("/:id", deleteTestimonialById);

export const testimonialsRouter = router;
