import { NextFunction, Request, Response } from "express";
import { Testimonials } from "./testimonials.model";
import {
  testimonialsSchema,
  testimonialsUpdateSchema,
} from "./testimonials.validation";
import { appError } from "../../errors/appError";
import { deleteCloudinaryImage } from "../../utils/cloudinary.helpers";

const TEXT_FIELDS = ["clientName", "designation", "desc", "rating"] as const;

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

export const createTestimonial = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!getImage(req)) {
      return next(new appError("Image is required", 400));
    }

    const data = testimonialsSchema.parse(buildPayload(req));
    const created = await Testimonials.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Testimonial created successfully",
      data: created,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // only delete uploaded files
    next(error);
  }
};

export const getAllTestimonials = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await Testimonials.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: data.length
        ? "Testimonials retrieved successfully"
        : "No testimonial found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getTestimonialById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Testimonials.findById(req.params.id);
    if (!doc) return next(new appError("Testimonial not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Testimonial retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTestimonialById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await Testimonials.findById(req.params.id);
    if (!existing) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Testimonial not found", 404));
    }

    const validated = testimonialsUpdateSchema.parse(buildPayload(req));

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Testimonials.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Testimonial not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (validated.img && validated.img !== existing.img) {
      await deleteCloudinaryImage(existing.img);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Testimonial updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // don't orphan the new upload
    next(error);
  }
};

export const deleteTestimonialById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Testimonials.findByIdAndDelete(req.params.id);
    if (!doc) return next(new appError("Testimonial not found", 404));

    await deleteCloudinaryImage(doc.img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Testimonial deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
