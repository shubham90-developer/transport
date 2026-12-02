"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.blogRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const blog_controller_1 = require("./blog.controller");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.single("img"), blog_controller_1.createBlog);
router.get("/", blog_controller_1.getAllBlogs);
router.get("/:id", blog_controller_1.getBlogById);
router.put("/:id", cloudinary_1.upload.single("img"), blog_controller_1.updateBlog);
router.delete("/:id", blog_controller_1.deleteBlog);
exports.blogRouter = router;
