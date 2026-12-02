"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bannerRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const banner_controller_1 = require("./banner.controller");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.single("img"), banner_controller_1.createBanner);
router.get("/", banner_controller_1.getAllBanners);
router.get("/:id", banner_controller_1.getBannerById);
router.put("/:id", cloudinary_1.upload.single("img"), banner_controller_1.updateBanner);
router.delete("/:id", banner_controller_1.deleteBanner);
exports.bannerRouter = router;
