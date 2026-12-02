import mongoose, { Schema } from "mongoose";
import { ITestimonials } from "./testimonials.interface";

const testimonialsSchema = new Schema<ITestimonials>(
  {
    clientName: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    desc: { type: String, required: true, trim: true },
    rating: { type: String, required: true, trim: true },
    img: { type: String, required: true, trim: true },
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

export const Testimonials = mongoose.model<ITestimonials>(
  "Testimonials",
  testimonialsSchema,
);
