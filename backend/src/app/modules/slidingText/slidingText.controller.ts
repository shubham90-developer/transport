import { NextFunction, Request, Response } from "express";
import { SlidingText } from "./slidingText.model";
import { appError } from "../../errors/appError";
import {
  slidingTextSchema,
  slidingTextUpdateSchema,
} from "./slidingText.validation";

export const createSlidingText = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = slidingTextSchema.parse(req.body);
    const created = await SlidingText.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Sliding text created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllSlidingText = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await SlidingText.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: data.length
        ? "Sliding text retrieved successfully"
        : "No sliding text found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getSlidingTextById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await SlidingText.findById(req.params.id);
    if (!doc) return next(new appError("Sliding text not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Sliding text retrieved successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSlidingTextById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = slidingTextUpdateSchema.parse(req.body);

    if (Object.keys(data).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await SlidingText.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true, runValidators: true },
    );
    if (!updated) return next(new appError("Sliding text not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Sliding text updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSlidingTextById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await SlidingText.findByIdAndDelete(req.params.id);
    if (!doc) return next(new appError("Sliding text not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Sliding text deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
