/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { Gallery } from "./gallery.model";
import { appError } from "../../errors/appError";
import { gallerySchema, galleryUpdateSchema } from "./gallery.validation";
import { cloudinary } from "../../config/cloudinary";

type MediaField = "img" | "video";
const MEDIA_FIELDS: MediaField[] = ["img", "video"];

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

// Uploaded file URLs, e.g. { img: "https://...", video: "https://..." }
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

export const createGallery = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = gallerySchema.parse({ ...req.body, ...getUploads(req) });

    const gallery = await Gallery.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Gallery item created successfully",
      data: gallery,
    });
  } catch (error) {
    await cleanupUploads(req);
    next(error);
  }
};

export const getAllGallery = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status } = req.query;
    const filter =
      status === "active" || status === "inactive" ? { status } : {};

    const items = await Gallery.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: items.length
        ? "Gallery retrieved successfully"
        : "No gallery item found",
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

export const galleryById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const gallery = await Gallery.findById(req.params.id);
    if (!gallery) return next(new appError("Gallery item not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Gallery item retrieved successfully",
      data: gallery,
    });
  } catch (error) {
    next(error);
  }
};

export const updateGalleryById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await Gallery.findById(req.params.id);
    if (!existing) {
      await cleanupUploads(req);
      return next(new appError("Gallery item not found", 404));
    }

    const uploads = getUploads(req);
    const data = galleryUpdateSchema.parse({ ...req.body, ...uploads });

    if (Object.keys(data).length === 0) {
      await cleanupUploads(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Gallery.findByIdAndUpdate(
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
      message: "Gallery item updated successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUploads(req);
    next(error);
  }
};

export const deleteGalleryById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const gallery = await Gallery.findByIdAndDelete(req.params.id);
    if (!gallery) return next(new appError("Gallery item not found", 404));

    await Promise.all(MEDIA_FIELDS.map((f) => deleteMedia(gallery[f])));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Gallery item deleted successfully",
      data: gallery,
    });
  } catch (error) {
    next(error);
  }
};
