"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.teamRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const team_controller_1 = require("./team.controller");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.single("image"), team_controller_1.createTeam);
router.get("/", team_controller_1.getAllTeam);
router.get("/:id", team_controller_1.getTeamById);
router.put("/:id", cloudinary_1.upload.single("image"), team_controller_1.updateTeam);
router.delete("/:id", team_controller_1.deleteTeam);
exports.teamRouter = router;
