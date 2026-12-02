"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.careerRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const career_controller_1 = require("./career.controller");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.single("img"), career_controller_1.createCareer);
router.get("/", career_controller_1.getAllCareers);
router.get("/:id", career_controller_1.getCareerById);
router.put("/:id", cloudinary_1.upload.single("img"), career_controller_1.updateCareer);
router.delete("/:id", career_controller_1.deleteCareer);
exports.careerRouter = router;
