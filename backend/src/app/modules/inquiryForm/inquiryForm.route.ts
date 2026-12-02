import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createInquiry,
  deleteInquiryById,
  getAllInquiries,
  getInquiryById,
} from "./inquiryForm.controller";

const router = express.Router();

router.post("/", upload.array("documents", 5), createInquiry); // public: the website form
router.get("/", getAllInquiries); // admin only
router.get("/:id", getInquiryById); // admin only
router.delete("/:id", deleteInquiryById); // admin only

export const inquiryFormRouter = router;
