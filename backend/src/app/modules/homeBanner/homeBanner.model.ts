import mongoose, { Schema } from "mongoose";
import { IHomeBanner } from "./homeBanner.interface";

const str = { type: String, required: true, trim: true };

const homeBannerSchema = new Schema<IHomeBanner>(
  {
    eyebrow: str,
    title: {
      type: new Schema(
        { line1: str, highlight: str, line2: str },
        { _id: false },
      ),
      required: true,
    },
    subTitle: str,
    highlight: str,
    shortDesc: str,
    cta: str,
    ctaNote: { type: String, trim: true },
    stats: {
      type: [new Schema({ value: str, label: str }, { _id: false })],
      default: [],
    },
    bgImage: { type: String, trim: true },
    bgVideo: { type: String, trim: true },
    order: { type: Number, default: 0 },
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

export const HomeBanner = mongoose.model<IHomeBanner>(
  "HomeBanner",
  homeBannerSchema,
);
