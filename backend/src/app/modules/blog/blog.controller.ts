import { NextFunction, Request, Response } from "express";
import { Blog } from "./blog.model";
import { blogSchema, blogUpdateSchema } from "./blog.validation";
import { appError } from "../../errors/appError";
import { deleteCloudinaryImage } from "../../utils/cloudinary.helpers";

const TEXT_FIELDS = [
  "title",
  "subtitle",
  "badge",
  "shortDesc",
  "desc",
  "quote",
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

export const createBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!getImage(req)) {
      return next(new appError("Image is required", 400));
    }

    const data = blogSchema.parse(buildPayload(req));
    const created = await Blog.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Blog created successfully",
      data: created,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // only delete uploaded files
    next(error);
  }
};

export const getAllBlogs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status, category } = req.query;
    const filter: Record<string, unknown> = { isDeleted: { $ne: true } };
    if (status === "active" || status === "inactive") filter.status = status;
    if (typeof category === "string" && category) filter.category = category;

    const data = await Blog.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0 ? "Blogs retrieved successfully" : "No blog found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getBlogById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Blog.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });
    if (!doc) return next(new appError("Blog not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Blog retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await Blog.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });
    if (!existing) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Blog not found", 404));
    }

    const validated = blogUpdateSchema.parse(buildPayload(req));

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Blog.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteCloudinaryImage(req.file?.path);
      return next(new appError("Blog not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (validated.img && validated.img !== existing.img) {
      await deleteCloudinaryImage(existing.img);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Blog updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteCloudinaryImage(req.file?.path); // don't orphan the new upload
    next(error);
  }
};

export const deleteBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Blog.findByIdAndDelete(req.params.id);
    if (!doc) return next(new appError("Blog not found", 404));

    await deleteCloudinaryImage(doc.img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Blog deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
