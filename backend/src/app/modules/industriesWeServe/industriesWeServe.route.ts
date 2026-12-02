import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createIndustriesWeServe,
  deleteIndustriesWeServeById,
  getAllIndustriesWeServe,
  getIndustriesWeServeById,
  updateIndustriesWeServeById,
} from "./industriesWeServe.controller";

const router = express.Router();

router.post("/", upload.array("images", 20), createIndustriesWeServe);
router.get("/", getAllIndustriesWeServe);
router.get("/:id", getIndustriesWeServeById);
router.put("/:id", upload.array("images", 20), updateIndustriesWeServeById);
router.delete("/:id", deleteIndustriesWeServeById);

export const industriesWeServeRouter = router;
