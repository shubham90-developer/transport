import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createGlobalFootprint,
  deleteGlobalFootprintById,
  getAllGlobalFootprint,
  getGlobalFootprintById,
  updateGlobalFootprintById,
} from "./globalFootprint.controller";

const router = express.Router();

router.post("/", upload.single("img"), createGlobalFootprint);
router.get("/", getAllGlobalFootprint);
router.get("/:id", getGlobalFootprintById);
router.put("/:id", upload.single("img"), updateGlobalFootprintById);
router.delete("/:id", deleteGlobalFootprintById);

export const globalFootprintRouter = router;
