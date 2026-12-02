import { NextFunction, Request, Response } from "express";
import { Faq } from "./faq.model";
import { appError } from "../../errors/appError";
import { faqSchema, updateFaqSchema } from "./faq.validation";

export const createFaq = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validateData = faqSchema.parse(req.body);

    const existing = await Faq.findOne({
      question: validateData.question,
      isDeleted: { $ne: true },
    });

    if (existing) {
      return next(new appError("FAQ already exists", 400));
    }

    const created = await Faq.create(validateData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "FAQ created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllFaq = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await Faq.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: data.length > 0 ? "FAQ retrieved successfully" : "No FAQ found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getFaqById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const faq = await Faq.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });

    if (!faq) {
      return next(new appError("FAQ not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "FAQ retrieved successfully",
      data: faq,
    });
  } catch (error) {
    next(error);
  }
};

export const updateFaq = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = updateFaqSchema.parse(req.body);

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Faq.findOneAndUpdate(
      { _id: req.params.id },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("FAQ not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "FAQ updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteFaq = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const faq = await Faq.findOneAndDelete({ _id: req.params.id });

    if (!faq) {
      return next(new appError("FAQ not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "FAQ deleted successfully",
      data: faq,
    });
  } catch (error) {
    next(error);
  }
};
