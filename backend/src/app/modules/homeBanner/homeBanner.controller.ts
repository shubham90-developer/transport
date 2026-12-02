/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { HomeBanner } from "./homeBanner.model";
import { appError } from "../../errors/appError";
import {
  homeBannerSchema,
  homeBannerUpdateSchema,
} from "./homeBanner.validation";
import { cloudinary } from "../../config/cloudinary";

type MediaField = "bgImage" | "bgVideo";
const MEDIA_FIELDS: MediaField[] = ["bgImage", "bgVideo"];

// "https://res.cloudinary.com/x/video/upload/v123/folder/abc.mp4" -> "folder/abc"
const getPublicId = (url: string) =>
  url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/)?.[1] ?? null;

const deleteMedia = async (url?: string) => {
  if (!url) return;
  try {
    const publicId = getPublicId(url);
    if (publicId) {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: url.includes("/video/upload/") ? "video" : "image",
      });
    }
  } catch (err) {
    console.error("Cloudinary media deletion failed:", err);
  }
};

// Uploaded file URLs, e.g. { bgImage: "https://...", bgVideo: "https://..." }
const getUploads = (req: Request) => {
  const files = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
  const uploads: Partial<Record<MediaField, string>> = {};
  for (const f of MEDIA_FIELDS) {
    if (files[f]?.[0]) uploads[f] = files[f][0].path;
  }
  return uploads;
};

const cleanupUploads = (req: Request) =>
  Promise.all(Object.values(getUploads(req)).map(deleteMedia));

export const createHomeBanner = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = homeBannerSchema.parse({ ...req.body, ...getUploads(req) });

    const homeBanner = await HomeBanner.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Banner created successfully",
      data: homeBanner,
    });
  } catch (error) {
    await cleanupUploads(req);
    next(error);
  }
};

export const getAllHomeBanner = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status } = req.query;
    const filter =
      status === "active" || status === "inactive" ? { status } : {};

    const banners = await HomeBanner.find(filter).sort({
      order: 1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: banners.length
        ? "Banners retrieved successfully"
        : "No banner found",
      data: banners,
    });
  } catch (error) {
    next(error);
  }
};

export const homeBannerById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const homeBanner = await HomeBanner.findById(req.params.id);
    if (!homeBanner) return next(new appError("Banner not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Banner retrieved successfully",
      data: homeBanner,
    });
  } catch (error) {
    next(error);
  }
};

export const updateHomeBannerById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await HomeBanner.findById(req.params.id);
    if (!existing) {
      await cleanupUploads(req);
      return next(new appError("Banner not found", 404));
    }

    const uploads = getUploads(req);
    const data = homeBannerUpdateSchema.parse({ ...req.body, ...uploads });

    if (Object.keys(data).length === 0) {
      await cleanupUploads(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await HomeBanner.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true, runValidators: true },
    );

    // Remove replaced media only after a successful DB update
    await Promise.all(
      (Object.keys(uploads) as MediaField[]).map((f) =>
        deleteMedia(existing[f]),
      ),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Banner updated successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUploads(req);
    next(error);
  }
};

export const deleteHomeBannerById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const homeBanner = await HomeBanner.findByIdAndDelete(req.params.id);
    if (!homeBanner) return next(new appError("Banner not found", 404));

    await Promise.all(MEDIA_FIELDS.map((f) => deleteMedia(homeBanner[f])));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Banner deleted successfully",
      data: homeBanner,
    });
  } catch (error) {
    next(error);
  }
};
