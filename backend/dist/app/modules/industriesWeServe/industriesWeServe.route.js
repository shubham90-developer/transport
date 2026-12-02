"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.industriesWeServeRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const industriesWeServe_controller_1 = require("./industriesWeServe.controller");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.array("images", 20), industriesWeServe_controller_1.createIndustriesWeServe);
router.get("/", industriesWeServe_controller_1.getAllIndustriesWeServe);
router.get("/:id", industriesWeServe_controller_1.getIndustriesWeServeById);
router.put("/:id", cloudinary_1.upload.array("images", 20), industriesWeServe_controller_1.updateIndustriesWeServeById);
router.delete("/:id", industriesWeServe_controller_1.deleteIndustriesWeServeById);
exports.industriesWeServeRouter = router;
