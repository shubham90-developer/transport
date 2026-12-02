import mongoose, { Schema } from "mongoose";
import { ISlidingText } from "./slidingText.interface";

const slidingTextSchema = new Schema<ISlidingText>(
  {
    title: { type: String, required: true, trim: true },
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

export const SlidingText = mongoose.model<ISlidingText>(
  "SlidingText",
  slidingTextSchema,
);
