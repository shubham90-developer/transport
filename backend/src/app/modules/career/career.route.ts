import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createCareer,
  deleteCareer,
  getAllCareers,
  getCareerById,
  updateCareer,
} from "./career.controller";

const router = express.Router();

router.post("/", upload.single("img"), createCareer);
router.get("/", getAllCareers);
router.get("/:id", getCareerById);
router.put("/:id", upload.single("img"), updateCareer);
router.delete("/:id", deleteCareer);

export const careerRouter = router;
