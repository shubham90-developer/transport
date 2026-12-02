import { NextFunction, Request, Response } from "express";
import { Banner } from "./banner.model";
import { bannerSchema, bannerUpdateSchema } from "./banner.validation";
import { appError } from "../../errors/appError";
import { deleteCloudinaryImage } from "../../utils/cloudinary.helpers";

const TEXT_FIELDS = ["title", "subtitle", "quoteTitle"] as const;

// Uploaded file wins; otherwise accept an `img` URL sent in the JSON body
const getImage = (req: Request): string | undefined =>
  req.file?.path ?? req.body?.img;

const buildPayload = (req: Request) => {
  const body = req.body ?? {};
  const payload: Record<string, unknown> = {};

  for (const f of TEXT_FIELDS) payload[f] = body[f];
  payload.img = getImage(req);

  if (body.isDeleted !== undefined) {
    payload.isDeleted = body.isDeleted === true || body.isDeleted === "true";
  }
  return payload;
};

export const createBanner = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!getImage(req)) {
      return next(new appError("Image is required", 400));
    }

    const data = bannerSchema.parse(buildPayload(req));
    const created = await Banner.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Banner created successfully",
      data: created,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // only delete uploaded files
    next(error);
  }
};

export const getAllBanners = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await Banner.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0 ? "Banners retrieved successfully" : "No banner found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getBannerById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Banner.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });
    if (!doc) return next(new appError("Banner not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Banner retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBanner = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await Banner.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });
    if (!existing) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Banner not found", 404));
    }

    const validated = bannerUpdateSchema.parse(buildPayload(req));

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Banner.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Banner not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (validated.img && validated.img !== existing.img) {
      await deleteCloudinaryImage(existing.img);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Banner updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // don't orphan the new upload
    next(error);
  }
};

export const deleteBanner = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Banner.findByIdAndDelete(req.params.id);
    if (!doc) return next(new appError("Banner not found", 404));

    await deleteCloudinaryImage(doc.img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Banner deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
