import { NextFunction, Request, Response } from "express";
import { GlobalFootprint } from "./globalFootprint.model";
import {
  globalFootprintSchema,
  globalFootprintUpdateSchema,
} from "./globalFootprint.validation";
import { appError } from "../../errors/appError";
import { deleteCloudinaryImage } from "../../utils/cloudinary.helpers";

const TEXT_FIELDS = [
  "title",
  "subtitle",
  "shortdesc",
  "country",
  "location",
  "headquarters",
  "ofcDesc",
] as const;

// Uploaded file wins; otherwise accept an `img` URL sent in the JSON body
const getImage = (req: Request): string | undefined =>
  req.file?.path ?? req.body?.img;

const buildPayload = (req: Request) => {
  const body = req.body ?? {};
  const payload: Record<string, unknown> = {};
  for (const f of TEXT_FIELDS) payload[f] = body[f];
  payload.img = getImage(req);
  return payload;
};

export const createGlobalFootprint = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!getImage(req)) {
      return next(new appError("Image is required", 400));
    }

    const data = globalFootprintSchema.parse(buildPayload(req));
    const created = await GlobalFootprint.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Global footprint created successfully",
      data: created,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // only delete uploaded files
    next(error);
  }
};

export const getAllGlobalFootprint = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { country } = req.query;
    const filter: Record<string, unknown> = {};
    if (typeof country === "string" && country) filter.country = country;

    const data = await GlobalFootprint.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: data.length
        ? "Global footprint retrieved successfully"
        : "No global footprint found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getGlobalFootprintById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await GlobalFootprint.findById(req.params.id);
    if (!doc) return next(new appError("Global footprint not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Global footprint retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updateGlobalFootprintById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await GlobalFootprint.findById(req.params.id);
    if (!existing) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Global footprint not found", 404));
    }

    const validated = globalFootprintUpdateSchema.parse(buildPayload(req));

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await GlobalFootprint.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Global footprint not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (validated.img && validated.img !== existing.img) {
      await deleteCloudinaryImage(existing.img);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Global footprint updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // don't orphan the new upload
    next(error);
  }
};

export const deleteGlobalFootprintById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await GlobalFootprint.findByIdAndDelete(req.params.id);
    if (!doc) return next(new appError("Global footprint not found", 404));

    await deleteCloudinaryImage(doc.img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Global footprint deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
