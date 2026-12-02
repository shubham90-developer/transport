"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.slidingTextRouter = void 0;
const express_1 = __importDefault(require("express"));
const slidingText_controller_1 = require("./slidingText.controller");
const router = express_1.default.Router();
router.post("/", slidingText_controller_1.createSlidingText);
router.get("/", slidingText_controller_1.getAllSlidingText);
router.get("/:id", slidingText_controller_1.getSlidingTextById);
router.put("/:id", slidingText_controller_1.updateSlidingTextById);
router.delete("/:id", slidingText_controller_1.deleteSlidingTextById);
exports.slidingTextRouter = router;
