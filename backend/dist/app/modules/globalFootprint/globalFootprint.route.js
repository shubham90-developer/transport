"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalFootprintRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const globalFootprint_controller_1 = require("./globalFootprint.controller");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.single("img"), globalFootprint_controller_1.createGlobalFootprint);
router.get("/", globalFootprint_controller_1.getAllGlobalFootprint);
router.get("/:id", globalFootprint_controller_1.getGlobalFootprintById);
router.put("/:id", cloudinary_1.upload.single("img"), globalFootprint_controller_1.updateGlobalFootprintById);
router.delete("/:id", globalFootprint_controller_1.deleteGlobalFootprintById);
exports.globalFootprintRouter = router;
