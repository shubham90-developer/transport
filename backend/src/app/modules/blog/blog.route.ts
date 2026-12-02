import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createBlog,
  deleteBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
} from "./blog.controller";

const router = express.Router();

router.post("/", upload.single("img"), createBlog);
router.get("/", getAllBlogs);
router.get("/:id", getBlogById);
router.put("/:id", upload.single("img"), updateBlog);
router.delete("/:id", deleteBlog);

export const blogRouter = router;
