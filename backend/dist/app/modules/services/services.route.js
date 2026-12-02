"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.servicesRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const services_controller_1 = require("./services.controller");
const router = express_1.default.Router();
const imageFields = cloudinary_1.upload.fields([
    { name: "vectorImg", maxCount: 1 },
    { name: "img", maxCount: 1 },
    { name: "whatsIncludeImages", maxCount: 20 },
]);
router.post("/", imageFields, services_controller_1.createServices);
router.get("/", services_controller_1.getAllServices);
router.get("/:id", services_controller_1.getServicesById);
router.put("/:id", imageFields, services_controller_1.updateServicesById);
router.delete("/:id", services_controller_1.deleteServicesById);
exports.servicesRouter = router;
