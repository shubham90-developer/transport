import mongoose, { Schema } from "mongoose";
import { ICareer } from "./career.interface";

const careerSchema = new Schema<ICareer>(
  {
    jobTitle: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    shortDesc: { type: String, required: true, trim: true },
    img: { type: String, required: true, trim: true },
    jobPostedDate: { type: String, required: true, trim: true },
    jobType: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    responsibility: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    isDeleted: { type: Boolean, default: false },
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

export const Career = mongoose.model<ICareer>("Career", careerSchema);
