import { NextFunction, Request, Response } from "express";
import { Services } from "./services.model";
import { servicesSchema, servicesUpdateSchema } from "./services.validation";
import { appError } from "../../errors/appError";
import {
  deleteCloudinaryImage,
  parseJson,
} from "../../utils/cloudinary.helpers";

const TEXT_FIELDS = [
  "icon",
  "title",
  "subtitle",
  "shortdesc",
  "desc",
  "placeTitle",
  "placeSubTitle",
  "howItWorkTitle",
  "howItWorkSubTitle",
] as const;

const SIMPLE_ARRAYS = ["keyPoints", "places", "howItWorks"] as const;
const SINGLE_IMAGES = ["vectorImg", "img"] as const;

type FilesMap = { [field: string]: Express.Multer.File[] };

const getFiles = (req: Request): FilesMap =>
  (req.files as FilesMap | undefined) ?? {};

const getUploaded = (req: Request, field: string): string[] =>
  (getFiles(req)[field] ?? []).map((f) => f.path);

const allUploaded = (req: Request): string[] =>
  Object.values(getFiles(req)).flatMap((arr) => arr.map((f) => f.path));

const deleteMany = async (urls: (string | undefined)[]) => {
  await Promise.all(urls.map((u) => deleteCloudinaryImage(u)));
};

// Uploaded file wins; otherwise accept a URL sent in the body
const getSingleImage = (
  req: Request,
  field: (typeof SINGLE_IMAGES)[number],
): string | undefined => getUploaded(req, field)[0] ?? req.body?.[field];

// whatsInclude items without an `img` URL get the uploaded files, in order
const buildWhatsInclude = (req: Request) => {
  const raw = parseJson(req.body?.whatsInclude, "whatsInclude");
  const files = getUploaded(req, "whatsIncludeImages");

  if (raw === undefined) {
    if (files.length) {
      throw new appError(
        "whatsIncludeImages were uploaded without whatsInclude",
        400,
      );
    }
    return undefined;
  }
  if (!Array.isArray(raw)) {
    throw new appError("whatsInclude must be an array", 400);
  }

  let idx = 0;
  const items = raw.map((item: any) => ({
    ...item,
    img: item?.img ?? files[idx++],
  }));

  if (idx !== files.length) {
    throw new appError(
      "Number of whatsIncludeImages must match whatsInclude items without an img URL",
      400,
    );
  }
  return items;
};

const buildPayload = (req: Request) => {
  const body = req.body ?? {};
  const payload: Record<string, unknown> = {};

  for (const f of TEXT_FIELDS) payload[f] = body[f];
  for (const f of SIMPLE_ARRAYS) payload[f] = parseJson(body[f], f);
  for (const f of SINGLE_IMAGES) payload[f] = getSingleImage(req, f);
  payload.whatsInclude = buildWhatsInclude(req);

  return payload;
};

export const createServices = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = servicesSchema.parse(buildPayload(req));
    const created = await Services.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Service created successfully",
      data: created,
    });
  } catch (error) {
    await deleteMany(allUploaded(req)); // only uploaded files
    next(error);
  }
};

export const getAllServices = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await Services.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: data.length
        ? "Services retrieved successfully"
        : "No service found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getServicesById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Services.findById(req.params.id);
    if (!doc) return next(new appError("Service not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Service retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updateServicesById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await Services.findById(req.params.id);
    if (!existing) {
      await deleteMany(allUploaded(req));
      return next(new appError("Service not found", 404));
    }

    const validated = servicesUpdateSchema.parse(buildPayload(req));

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      await deleteMany(allUploaded(req));
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Services.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteMany(allUploaded(req));
      return next(new appError("Service not found", 404));
    }

    // Delete replaced / dropped images only after a successful DB update
    const stale: (string | undefined)[] = [];

    for (const f of SINGLE_IMAGES) {
      if (validated[f] && validated[f] !== existing[f]) stale.push(existing[f]);
    }
    if (validated.whatsInclude) {
      const kept = new Set(validated.whatsInclude.map((i) => i.img));
      for (const item of existing.whatsInclude) {
        if (!kept.has(item.img)) stale.push(item.img);
      }
    }
    await deleteMany(stale);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Service updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteMany(allUploaded(req)); // don't orphan new uploads
    next(error);
  }
};

export const deleteServicesById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Services.findByIdAndDelete(req.params.id);
    if (!doc) return next(new appError("Service not found", 404));

    await deleteMany([
      doc.vectorImg,
      doc.img,
      ...doc.whatsInclude.map((i) => i.img),
    ]);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Service deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
