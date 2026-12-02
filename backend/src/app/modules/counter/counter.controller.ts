import { NextFunction, Request, Response } from "express";
import { Counter } from "./counter.model";
import { appError } from "../../errors/appError";
import { counterSchema, updateCounterSchema } from "./counter.validation";

export const createCounter = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = counterSchema.parse(req.body);
    const created = await Counter.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Counter created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCounterData = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await Counter.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: data.length
        ? "Counter retrieved successfully"
        : "No counter found",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCounter = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = updateCounterSchema.parse(req.body);

    if (Object.keys(data).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Counter.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true, runValidators: true },
    );

    if (!updated) return next(new appError("Counter not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Counter updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
