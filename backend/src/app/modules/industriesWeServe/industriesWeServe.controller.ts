import { NextFunction, Request, Response } from "express";
import { IndustriesWeServe } from "./industriesWeServe.model";
import {
  industriesWeServeSchema,
  industriesWeServeUpdateSchema,
} from "./industriesWeServe.validation";
import { appError } from "../../errors/appError";
import {
  deleteCloudinaryImage,
  parseJson,
} from "../../utils/cloudinary.helpers";

const TEXT_FIELDS = ["title", "subtitle", "shortdesc", "titleDesc"] as const;

const getUploadedUrls = (req: Request): string[] =>
  (Array.isArray(req.files) ? req.files : []).map((f) => f.path);

const deleteMany = async (urls: string[]) => {
  await Promise.all(urls.map((u) => deleteCloudinaryImage(u)));
};

// Industries without an `img` URL get the uploaded files, in order.
const buildIndustries = (req: Request) => {
  const raw = parseJson(req.body?.industries, "industries");
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw)) {
    throw new appError("industries must be an array", 400);
  }

  const files = getUploadedUrls(req);
  let next = 0;
  const industries = raw.map((item: any) => ({
    ...item,
    img: item?.img ?? files[next++],
  }));

  if (next !== files.length) {
    throw new appError(
      "Number of uploaded images must match industries without an img URL",
      400,
    );
  }
  return industries;
};

const buildPayload = (req: Request) => {
  const body = req.body ?? {};
  const payload: Record<string, unknown> = {};
  for (const f of TEXT_FIELDS) payload[f] = body[f];
  payload.industries = buildIndustries(req);
  return payload;
};

export const createIndustriesWeServe = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = industriesWeServeSchema.parse(buildPayload(req));
    const created = await IndustriesWeServe.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Industries we serve created successfully",
      data: created,
    });
  } catch (error) {
    await deleteMany(getUploadedUrls(req)); // only uploaded files
    next(error);
  }
};

export const getAllIndustriesWeServe = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await IndustriesWeServe.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: data.length
        ? "Industries we serve retrieved successfully"
        : "No industries we serve found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getIndustriesWeServeById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await IndustriesWeServe.findById(req.params.id);
    if (!doc) return next(new appError("Industries we serve not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Industries we serve retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updateIndustriesWeServeById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await IndustriesWeServe.findById(req.params.id);
    if (!existing) {
      await deleteMany(getUploadedUrls(req));
      return next(new appError("Industries we serve not found", 404));
    }

    const validated = industriesWeServeUpdateSchema.parse(buildPayload(req));

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      await deleteMany(getUploadedUrls(req));
      return next(new appError("No data provided to update", 400));
    }

    const updated = await IndustriesWeServe.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteMany(getUploadedUrls(req));
      return next(new appError("Industries we serve not found", 404));
    }

    // Delete images that were dropped, only after a successful DB update
    if (validated.industries) {
      const kept = new Set(validated.industries.map((i) => i.img));
      const removed = existing.industries
        .map((i) => i.img)
        .filter((url) => !kept.has(url));
      await deleteMany(removed);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Industries we serve updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteMany(getUploadedUrls(req)); // don't orphan new uploads
    next(error);
  }
};

export const deleteIndustriesWeServeById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await IndustriesWeServe.findByIdAndDelete(req.params.id);
    if (!doc) return next(new appError("Industries we serve not found", 404));

    await deleteMany(doc.industries.map((i) => i.img));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Industries we serve deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
