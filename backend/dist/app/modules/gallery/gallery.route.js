"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.galleryRouter = void 0;
const express_1 = __importDefault(require("express"));
const gallery_controller_1 = require("./gallery.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
const media = cloudinary_1.upload.fields([
    { name: "img", maxCount: 1 },
    { name: "video", maxCount: 1 },
]);
router.post("/", media, gallery_controller_1.createGallery);
router.get("/", gallery_controller_1.getAllGallery);
router.get("/:id", gallery_controller_1.galleryById);
router.put("/:id", media, gallery_controller_1.updateGalleryById);
router.delete("/:id", gallery_controller_1.deleteGalleryById);
exports.galleryRouter = router;
