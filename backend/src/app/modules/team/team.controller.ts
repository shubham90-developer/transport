/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import { cloudinary } from "../../config/cloudinary";
import { teamSchema, teamUpdateSchema } from "./team.validation";
import { Team } from "./team.model";

const getPublicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
  return match ? match[1] : null;
};

const deleteCloudinaryImage = async (url?: string) => {
  if (!url) return;
  try {
    const publicId = getPublicIdFromUrl(url);
    if (publicId) {
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    }
  } catch (err) {
    console.error("Cloudinary image deletion failed:", err);
  }
};

// Uploaded file wins; otherwise accept an `image` URL sent in the JSON body
const getImage = (req: Request): string | undefined =>
  req.file?.path ?? req.body?.image;

export const createTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const image = getImage(req);
    if (!image) {
      return next(new appError("Image is required", 400));
    }

    const { name, designation, status } = req.body;

    const validateData = teamSchema.parse({
      name,
      designation,
      status,
      image,
    });

    const created = await Team.create(validateData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Team member created successfully",
      data: created,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // only delete uploaded files
    next(error);
  }
};

export const getAllTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status } = req.query;
    const filter: Record<string, unknown> = { isDeleted: { $ne: true } };
    if (status === "active" || status === "inactive") filter.status = status;

    const data = await Team.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Team members retrieved successfully"
          : "No team member found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getTeamById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Team.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });

    if (!doc) {
      return next(new appError("Team member not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Team member retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await Team.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });
    if (!existing) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Team member not found", 404));
    }

    const { name, designation, status } = req.body;

    const validated = teamUpdateSchema.parse({
      name,
      designation,
      status,
      image: getImage(req),
    });

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Team.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Team member not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (validated.image && validated.image !== existing.image) {
      await deleteCloudinaryImage(existing.image);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Team member updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // don't orphan the new upload
    next(error);
  }
};

export const deleteTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Team.findByIdAndDelete(req.params.id);

    if (!doc) {
      return next(new appError("Team member not found", 404));
    }

    await deleteCloudinaryImage(doc.image);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Team member deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
