import { NextFunction, Request, Response } from "express";
import { InquiryForm } from "./inquiryForm.model";
import { inquiryFormSchema } from "./inquiryForm.validation";
import { Services } from "../services/services.model"; // adjust path if needed
import { appError } from "../../errors/appError";
import { deleteCloudinaryImage } from "../../utils/cloudinary.helpers";

const FIELDS = [
  "requirements",
  "qty",
  "startDate",
  "typeOfWorkforce",
  "gender",
  "budget",
  "budgetType",
  "fullName",
  "email",
  "mobile",
  "alternateMobile",
  "companyName",
  "companyWeb",
  "companyEmail",
  "companyGST",
  "companyAddress",
  "country",
  "state",
  "city",
  "pincode",
  "landmark",
  "note",
] as const;

const getUploaded = (req: Request): string[] =>
  (Array.isArray(req.files) ? req.files : []).map((f) => f.path);

const deleteMany = async (urls: string[]) => {
  await Promise.all(urls.map((u) => deleteCloudinaryImage(u)));
};

// services can arrive as: a JSON array, a JSON string, "id1,id2", or repeated form-data keys
const toArray = (value: unknown): string[] | undefined => {
  if (value === undefined || value === "") return undefined;
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    if (value.trim().startsWith("[")) {
      try {
        return JSON.parse(value);
      } catch {
        throw new appError("services must be valid JSON", 400);
      }
    }
    return value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return undefined;
};

export const createInquiry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body = req.body ?? {};
    const payload: Record<string, unknown> = {};
    for (const f of FIELDS) payload[f] = body[f];
    payload.services = toArray(body.services);
    payload.documents = getUploaded(req);

    const data = inquiryFormSchema.parse(payload);

    // make sure every selected service really exists
    const found = await Services.countDocuments({
      _id: { $in: data.services },
    });
    if (found !== new Set(data.services).size) {
      throw new appError("One or more selected services do not exist", 400);
    }

    const created = await InquiryForm.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Inquiry submitted successfully",
      data: created,
    });
  } catch (error) {
    await deleteMany(getUploaded(req)); // don't orphan uploads
    next(error);
  }
};

export const getAllInquiries = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { requirements, service } = req.query;
    const filter: Record<string, unknown> = {};
    if (
      requirements === "urgent" ||
      requirements === "not_urgent" ||
      requirements === "just_checking"
    ) {
      filter.requirements = requirements;
    }
    if (typeof service === "string" && service) filter.services = service;

    const data = await InquiryForm.find(filter)
      .populate("services", "title icon")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: data.length
        ? "Inquiries retrieved successfully"
        : "No inquiry found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getInquiryById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await InquiryForm.findById(req.params.id).populate(
      "services",
      "title icon",
    );
    if (!doc) return next(new appError("Inquiry not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Inquiry retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteInquiryById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await InquiryForm.findByIdAndDelete(req.params.id);
    if (!doc) return next(new appError("Inquiry not found", 404));

    await deleteMany(doc.documents);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Inquiry deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
