import mongoose, { Schema } from "mongoose";
import { IIndustriesWeServe } from "./industriesWeServe.interface";

const industryValueSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    subTitle: { type: String, required: true, trim: true },
    img: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const industriesWeServeSchema = new Schema<IIndustriesWeServe>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    shortdesc: { type: String, required: true, trim: true },
    titleDesc: { type: String, required: true, trim: true },
    industries: {
      type: [industryValueSchema],
      validate: {
        validator: (v: unknown[]) => v.length > 0,
        message: "At least one industry is required",
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        const fmt = (d: Date) =>
          new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
        ret.createdAt = fmt(ret.createdAt);
        ret.updatedAt = fmt(ret.updatedAt);
        return ret;
      },
    },
  },
);

export const IndustriesWeServe = mongoose.model<IIndustriesWeServe>(
  "IndustriesWeServe",
  industriesWeServeSchema,
);
