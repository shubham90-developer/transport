import express from "express";
import { upload } from "../../config/cloudinary";
import { createAboutUs, getAboutUs, updateAboutUs } from "./about.controller";

const router = express.Router();

router.post("/", upload.single("img"), createAboutUs);
router.get("/", getAboutUs);
router.put("/:id", upload.single("img"), updateAboutUs);

export const aboutUsRouter = router;
