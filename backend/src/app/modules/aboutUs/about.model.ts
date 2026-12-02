import mongoose, { Schema } from "mongoose";
import { IAboutUs } from "./about.interface";

const highlightSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const overviewValueSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    shortDesc: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const coreValueSchema = new Schema(
  {
    icon: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    shortDesc: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const aboutUsSchema = new Schema<IAboutUs>(
  {
    title: { type: String, required: true, trim: true },
    subTitle: { type: String, required: true, trim: true },
    shortDesc: { type: String, required: true, trim: true },
    img: { type: String, required: true, trim: true },
    imgOverTitle: { type: String, required: true, trim: true },
    values: { type: [highlightSchema], default: [] },

    overviewTitle: { type: String, required: true, trim: true },
    overviewSubTitle: { type: String, required: true, trim: true },
    overviewShortDesc: { type: String, required: true, trim: true },
    overviewDesc: { type: String, required: true, trim: true },
    overviewValues: { type: [overviewValueSchema], default: [] },

    corrvalueTitle: { type: String, required: true, trim: true },
    corrvalueSubTitle: { type: String, required: true, trim: true },
    corrvalue: { type: [coreValueSchema], default: [] },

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

export const AboutUs = mongoose.model<IAboutUs>("AboutUs", aboutUsSchema);
