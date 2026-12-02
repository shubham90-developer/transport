"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.testimonialsRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const testimonials_controller_1 = require("./testimonials.controller");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.single("img"), testimonials_controller_1.createTestimonial);
router.get("/", testimonials_controller_1.getAllTestimonials);
router.get("/:id", testimonials_controller_1.getTestimonialById);
router.put("/:id", cloudinary_1.upload.single("img"), testimonials_controller_1.updateTestimonialById);
router.delete("/:id", testimonials_controller_1.deleteTestimonialById);
exports.testimonialsRouter = router;
