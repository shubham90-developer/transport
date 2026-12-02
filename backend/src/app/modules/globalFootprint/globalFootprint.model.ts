import mongoose, { Schema } from "mongoose";
import { IGlobalFootprint } from "./globalFootprint.interface";

const globalFootprintSchema = new Schema<IGlobalFootprint>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    shortdesc: { type: String, required: true, trim: true },
    img: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    headquarters: { type: String, required: true, trim: true },
    ofcDesc: { type: String, required: true, trim: true },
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

export const GlobalFootprint = mongoose.model<IGlobalFootprint>(
  "GlobalFootprint",
  globalFootprintSchema,
);
