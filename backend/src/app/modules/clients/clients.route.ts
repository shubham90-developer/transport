import express from "express";
import {
  clientById,
  createClient,
  deleteClientById,
  getAllClients,
  updateClientById,
} from "./clients.controller";
import { upload } from "../../config/cloudinary";

const router = express.Router();

router.post("/", upload.single("logo"), createClient);
router.get("/", getAllClients);
router.get("/:id", clientById);
router.put("/:id", upload.single("logo"), updateClientById);
router.delete("/:id", deleteClientById);

export const clientsRouter = router;
