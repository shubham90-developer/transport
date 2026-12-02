/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { Clients } from "./clients.model";
import { appError } from "../../errors/appError";
import { clientsSchema, clientsUpdateSchema } from "./clients.validation";
import { cloudinary } from "../../config/cloudinary";

// "https://res.cloudinary.com/x/image/upload/v123/folder/abc.png" -> "folder/abc"
const getPublicId = (url: string) =>
  url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/)?.[1] ?? null;

const deleteLogo = async (url?: string) => {
  if (!url) return;
  try {
    const publicId = getPublicId(url);
    if (publicId) await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Cloudinary logo deletion failed:", err);
  }
};

// Uploaded file wins; otherwise keep a `logo` URL sent in the JSON body
const withLogo = (req: Request) => ({
  ...req.body,
  ...(req.file && { logo: req.file.path }),
});

export const createClient = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const payload = withLogo(req);
    if (!payload.logo) {
      return next(new appError("Logo is required", 400));
    }

    const data = clientsSchema.parse(payload);
    const client = await Clients.create(data);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Client created successfully",
      data: client,
    });
  } catch (error) {
    await deleteLogo(req.file?.path); // only delete uploaded files
    next(error);
  }
};

export const getAllClients = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status } = req.query;
    const filter =
      status === "active" || status === "inactive" ? { status } : {};

    const clients = await Clients.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: clients.length
        ? "Clients retrieved successfully"
        : "No client found",
      data: clients,
    });
  } catch (error) {
    next(error);
  }
};

export const clientById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const client = await Clients.findById(req.params.id);
    if (!client) return next(new appError("Client not found", 404));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Client retrieved successfully",
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

export const updateClientById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await Clients.findById(req.params.id);
    if (!existing) {
      await deleteLogo(req.file?.path);
      return next(new appError("Client not found", 404));
    }

    const data = clientsUpdateSchema.parse(withLogo(req));

    if (Object.keys(data).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Clients.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true, runValidators: true },
    );

    // Remove the old logo only after a successful DB update
    if (data.logo && data.logo !== existing.logo) {
      await deleteLogo(existing.logo);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Client updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteLogo(req.file?.path);
    next(error);
  }
};

export const deleteClientById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const client = await Clients.findByIdAndDelete(req.params.id);
    if (!client) return next(new appError("Client not found", 404));

    await deleteLogo(client.logo);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Client deleted successfully",
      data: client,
    });
  } catch (error) {
    next(error);
  }
};
