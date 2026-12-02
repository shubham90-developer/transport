import { NextFunction, Request, Response } from "express";
import { appError } from "../../errors/appError";
import { cleanHtml } from "../../utils/sanitize.helpers";
import { privacySchema, updatePrivacySchema } from "./privacypolicy.validation";
import { Privacy } from "./privacypolicy.model";

export const createPrivacyPolicy = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validateData = privacySchema.parse(req.body);

    // only the HTML field needs sanitizing
    validateData.content = cleanHtml(validateData.content);

    const created = await Privacy.create(validateData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Privacy policy created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllPrivacyPolicy = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await Privacy.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Privacy policy retrieved successfully"
          : "No privacy policy found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getPrivacyPolicyById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await Privacy.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });

    if (!doc) {
      return next(new appError("Privacy policy not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Privacy policy retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePrivacyPolicy = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = updatePrivacySchema.parse(req.body);

    if (validated.content) validated.content = cleanHtml(validated.content);

    // Only keep fields that were actually provided
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Privacy.findOneAndUpdate(
      { _id: req.params.id },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Privacy policy not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Privacy policy updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
