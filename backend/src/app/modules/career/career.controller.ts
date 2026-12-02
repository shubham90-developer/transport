import { NextFunction, Request, Response } from "express";
import { Career } from "./career.model";
import { careerSchema, careerUpdateSchema } from "./career.validation";
import { appError } from "../../errors/appError";
import { deleteCloudinaryImage } from "../../utils/cloudinary.helpers";

const TEXT_FIELDS = [
  "jobTitle",
  "location",
  "shortDesc",
  "jobPostedDate",
  "jobType",
  "role",
  "responsibility",
  "category",
  "status",
] as const;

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

export const createCareer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!getImage(req)) {
      return next(new appError("Image is required", 400));
    }

    const validateData = careerSchema.parse(buildPayload(req));
    const created = await Career.create(validateData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Career created successfully",
      data: created,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // only delete uploaded files
    next(error);
  }
};

export const getAllCareers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status, category } = req.query;
    const filter: Record<string, unknown> = { isDeleted: { $ne: true } };
    if (status === "active" || status === "inactive") filter.status = status;
    if (typeof category === "string" && category) filter.category = category;

    const data = await Career.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0 ? "Careers retrieved successfully" : "No career found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getCareerById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Career.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });
    if (!doc) return next(new appError("Career not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Career retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCareer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await Career.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });
    if (!existing) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Career not found", 404));
    }

    const validated = careerUpdateSchema.parse(buildPayload(req));

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Career.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Career not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (validated.img && validated.img !== existing.img) {
      await deleteCloudinaryImage(existing.img);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Career updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // don't orphan the new upload
    next(error);
  }
};

export const deleteCareer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Career.findByIdAndDelete(req.params.id);
    if (!doc) return next(new appError("Career not found", 404));

    await deleteCloudinaryImage(doc.img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Career deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
