"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.clientsRouter = void 0;
const express_1 = __importDefault(require("express"));
const clients_controller_1 = require("./clients.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.single("logo"), clients_controller_1.createClient);
router.get("/", clients_controller_1.getAllClients);
router.get("/:id", clients_controller_1.clientById);
router.put("/:id", cloudinary_1.upload.single("logo"), clients_controller_1.updateClientById);
router.delete("/:id", clients_controller_1.deleteClientById);
exports.clientsRouter = router;
