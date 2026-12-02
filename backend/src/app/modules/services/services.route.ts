import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createServices,
  deleteServicesById,
  getAllServices,
  getServicesById,
  updateServicesById,
} from "./services.controller";

const router = express.Router();

const imageFields = upload.fields([
  { name: "vectorImg", maxCount: 1 },
  { name: "img", maxCount: 1 },
  { name: "whatsIncludeImages", maxCount: 20 },
]);

router.post("/", imageFields, createServices);
router.get("/", getAllServices);
router.get("/:id", getServicesById);
router.put("/:id", imageFields, updateServicesById);
router.delete("/:id", deleteServicesById);

export const servicesRouter = router;
