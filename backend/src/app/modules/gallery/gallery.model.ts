import mongoose, { Schema } from "mongoose";
import { IGallery } from "./gallery.interface";

const gallerySchema = new Schema<IGallery>(
  {
    img: { type: String, trim: true },
    video: { type: String, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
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

export const Gallery = mongoose.model<IGallery>("Gallery", gallerySchema);
