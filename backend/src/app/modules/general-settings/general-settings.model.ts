import mongoose, { Schema } from "mongoose";
import { IGeneralSettings } from "./general-settings.interface";

const generalSettingsSchema = new Schema<IGeneralSettings>(
  {
    logo: { type: String, trim: true },
    favicon: { type: String, trim: true },

    mobileNo: { type: String, trim: true },
    alternateMobileNo: { type: String, trim: true },

    mail: { type: String, trim: true, lowercase: true },
    alternateEmail: { type: String, trim: true, lowercase: true },

    address: { type: String, trim: true },
    addressIframe: { type: String, trim: true },
    workingHrs: { type: String, trim: true },

    facebook: { type: String, trim: true },
    instagram: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    twitter: { type: String, trim: true },
    youtube: { type: String, trim: true },
    whatsApp: { type: String, trim: true },

    footerDesc: { type: String, trim: true },
    footerCopyrights: { type: String, trim: true },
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

export const GeneralSettings = mongoose.model<IGeneralSettings>(
  "GeneralSettings",
  generalSettingsSchema,
);
