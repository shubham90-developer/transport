import { NextFunction, Request, Response } from "express";
import { AboutUs } from "./about.model";
import { aboutUsSchema, aboutUsUpdateSchema } from "./about.validation";
import { appError } from "../../errors/appError";
import {
  deleteCloudinaryImage,
  parseJson,
} from "../../utils/cloudinary.helpers";

const TEXT_FIELDS = [
  "title",
  "subTitle",
  "shortDesc",
  "imgOverTitle",
  "overviewTitle",
  "overviewSubTitle",
  "overviewShortDesc",
  "overviewDesc",
  "corrvalueTitle",
  "corrvalueSubTitle",
] as const;

const ARRAY_FIELDS = ["values", "overviewValues", "corrvalue"] as const;

// Uploaded file wins; otherwise accept an `img` URL sent in the JSON body
const getImage = (req: Request): string | undefined =>
  req.file?.path ?? req.body?.img;

// Collect text fields + parse array fields (form-data sends them as JSON strings)
const buildPayload = (req: Request) => {
  const body = req.body ?? {};
  const payload: Record<string, unknown> = {};

  for (const f of TEXT_FIELDS) payload[f] = body[f];
  for (const f of ARRAY_FIELDS) payload[f] = parseJson(body[f], f);

  payload.img = getImage(req);
  if (body.isDeleted !== undefined) {
    payload.isDeleted = body.isDeleted === true || body.isDeleted === "true";
  }
  return payload;
};

export const createAboutUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!getImage(req)) {
      return next(new appError("Image is required", 400));
    }

    const validateData = aboutUsSchema.parse(buildPayload(req));

    const existing = await AboutUs.findOne({
      title: validateData.title,
      isDeleted: { $ne: true },
    });

    if (existing) {
      await deleteCloudinaryImage(req.file?.path); // only delete uploaded files
      return next(new appError("About Us already exists", 400));
    }

    const created = await AboutUs.create(validateData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "About Us created successfully",
      data: created,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path);
    next(error);
  }
};

export const getAboutUs = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await AboutUs.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "About us retrieved successfully"
          : "No about us found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAboutUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await AboutUs.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });
    if (!existing) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("About us not found", 404));
    }

    const validated = aboutUsUpdateSchema.parse(buildPayload(req));

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await AboutUs.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("About us not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (validated.img && validated.img !== existing.img) {
      await deleteCloudinaryImage(existing.img);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "About us updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // don't orphan the new upload
    next(error);
  }
};
