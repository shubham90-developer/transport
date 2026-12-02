import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import {
  deleteCloudinaryImage,
  deleteCloudinaryImages,
  getUploadedPaths,
} from "../../utils/cloudinary.helpers";
import { GeneralSettings } from "./general-settings.model";
import { updateGeneralSettingsSchema } from "./general-settings.validation";

const PLAIN_FIELDS = [
  "mobileNo",
  "alternateMobileNo",
  "mail",
  "alternateEmail",
  "address",
  "addressIframe",
  "workingHrs",
  "facebook",
  "instagram",
  "linkedin",
  "twitter",
  "youtube",
  "whatsApp",
  "footerDesc",
  "footerCopyrights",
] as const;

const IMAGE_FIELDS = ["logo", "favicon"] as const;

// Uploaded file wins; otherwise accept a URL sent in the JSON body
const getImage = (req: Request, name: (typeof IMAGE_FIELDS)[number]) => {
  const files = req.files as
    | { [fieldname: string]: Express.Multer.File[] }
    | undefined;
  return files?.[name]?.[0]?.path ?? req.body?.[name];
};

const buildPayload = (req: Request) => {
  const body = req.body ?? {};
  const payload: Record<string, unknown> = {};
  for (const f of PLAIN_FIELDS) payload[f] = body[f];
  for (const f of IMAGE_FIELDS) payload[f] = getImage(req, f);
  return payload;
};

// POST: create the settings once. Fails if they already exist (use PUT to update).
export const createGeneralSettings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await GeneralSettings.findOne();
    if (existing) {
      await deleteCloudinaryImages(getUploadedPaths(req));
      return next(
        new appError("Settings already exist. Use PUT to update them.", 400),
      );
    }

    const validated = updateGeneralSettingsSchema.parse(buildPayload(req));

    // keep only the fields that were actually sent
    const data = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined && v !== ""),
    );

    if (Object.keys(data).length === 0) {
      await deleteCloudinaryImages(getUploadedPaths(req));
      return next(new appError("No data provided", 400));
    }

    const created = await GeneralSettings.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Settings created successfully",
      data: created,
    });
  } catch (error) {
    await deleteCloudinaryImages(getUploadedPaths(req)); // don't orphan uploads
    next(error);
  }
};

export const getGeneralSettings = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const settings = await GeneralSettings.findOne();

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: settings
        ? "Settings retrieved successfully"
        : "Settings not created yet",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

// creates the settings on first save, updates them afterwards
export const updateGeneralSettings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await GeneralSettings.findOne();

    const validated = updateGeneralSettingsSchema.parse(buildPayload(req));

    // "" is kept for text fields so they can be cleared; images only change when sent
    const $set: Record<string, unknown> = {};
    for (const field of PLAIN_FIELDS) {
      if (validated[field] !== undefined) $set[field] = validated[field];
    }
    for (const field of IMAGE_FIELDS) {
      if (validated[field]) $set[field] = validated[field];
    }

    if (Object.keys($set).length === 0) {
      await deleteCloudinaryImages(getUploadedPaths(req));
      return next(new appError("No data provided to update", 400));
    }

    const updated = await GeneralSettings.findOneAndUpdate(
      {},
      { $set },
      { new: true, upsert: true, runValidators: true },
    );

    // Delete replaced images only after a successful DB write
    for (const field of IMAGE_FIELDS) {
      const next_ = validated[field];
      const old = existing?.get(field);
      if (next_ && old && next_ !== old) {
        await deleteCloudinaryImage(old);
      }
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: existing
        ? "Settings updated successfully"
        : "Settings created successfully",
      data: updated,
    });
  } catch (error) {
    await deleteCloudinaryImages(getUploadedPaths(req)); // don't orphan new uploads
    next(error);
  }
};
