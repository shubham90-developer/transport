import mongoose, { Schema } from "mongoose";
import { IServices } from "./services.interface";

const str = { type: String, required: true, trim: true };

const keyPointSchema = new Schema(
  { icon: str, title: str, subtitle: str },
  { _id: false },
);

const whatsIncludeSchema = new Schema(
  { img: str, title: str, subtitle: str },
  { _id: false },
);

const placeSchema = new Schema({ title: str }, { _id: false });

const howItWorksSchema = new Schema(
  { icon: str, title: str, subtitle: str },
  { _id: false },
);

const servicesSchema = new Schema<IServices>(
  {
    icon: str,
    title: str,
    subtitle: str,
    shortdesc: str,
    desc: str,
    vectorImg: str,
    img: str,
    keyPoints: { type: [keyPointSchema], default: [] },
    whatsInclude: { type: [whatsIncludeSchema], default: [] },
    placeTitle: str,
    placeSubTitle: str,
    places: { type: [placeSchema], default: [] },
    howItWorkTitle: str,
    howItWorkSubTitle: str,
    howItWorks: { type: [howItWorksSchema], default: [] },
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

export const Services = mongoose.model<IServices>("Services", servicesSchema);
