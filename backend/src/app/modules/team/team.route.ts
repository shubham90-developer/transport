import express from "express";

import { upload } from "../../config/cloudinary";
import {
  createTeam,
  deleteTeam,
  getAllTeam,
  getTeamById,
  updateTeam,
} from "./team.controller";

const router = express.Router();

router.post("/", upload.single("image"), createTeam);
router.get("/", getAllTeam);
router.get("/:id", getTeamById);
router.put("/:id", upload.single("image"), updateTeam);
router.delete("/:id", deleteTeam);

export const teamRouter = router;
