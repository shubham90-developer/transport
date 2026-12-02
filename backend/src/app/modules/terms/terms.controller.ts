import { NextFunction, Request, Response } from "express";
import { appError } from "../../errors/appError";
import { cleanHtml } from "../../utils/sanitize.helpers";
import { termsSchema, updateTermsSchema } from "./terms.validation";
import { Terms } from "./terms.model";

export const createTerms = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validateData = termsSchema.parse(req.body);

    // only the HTML field needs sanitizing
    validateData.content = cleanHtml(validateData.content);

    const created = await Terms.create(validateData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Terms created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllTerms = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await Terms.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0 ? "Terms retrieved successfully" : "No Terms found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTerms = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = updateTermsSchema.parse(req.body);

    if (validated.content) validated.content = cleanHtml(validated.content);

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Terms.findOneAndUpdate(
      { _id: req.params.id },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Terms not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Terms updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
