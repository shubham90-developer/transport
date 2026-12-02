import mongoose, { Schema } from "mongoose";
import { IPrivacyPolicy } from "./privacypolicy.interface";

const privacySchema = new Schema<IPrivacyPolicy>(
  {
    title: { type: String, required: true, trim: true },
    subTitle: { type: String, required: true, trim: true },
    shortDesc: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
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

export const Privacy = mongoose.model<IPrivacyPolicy>("Privacy", privacySchema);
