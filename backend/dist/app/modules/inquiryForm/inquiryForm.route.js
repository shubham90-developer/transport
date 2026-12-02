"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.inquiryFormRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const inquiryForm_controller_1 = require("./inquiryForm.controller");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.array("documents", 5), inquiryForm_controller_1.createInquiry); // public: the website form
router.get("/", inquiryForm_controller_1.getAllInquiries); // admin only
router.get("/:id", inquiryForm_controller_1.getInquiryById); // admin only
router.delete("/:id", inquiryForm_controller_1.deleteInquiryById); // admin only
exports.inquiryFormRouter = router;
