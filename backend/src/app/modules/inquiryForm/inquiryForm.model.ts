import mongoose, { Schema } from "mongoose";
import { IInquiryForm } from "./inquiryForm.interface";

const str = { type: String, required: true, trim: true };
const optStr = { type: String, trim: true };

const inquiryFormSchema = new Schema<IInquiryForm>(
  {
    services: {
      type: [{ type: Schema.Types.ObjectId, ref: "Services" }],
      validate: {
        validator: (v: unknown[]) => v.length > 0,
        message: "Select at least one service",
      },
    },
    requirements: {
      type: String,
      enum: ["urgent", "not_urgent", "just_checking"],
      required: true,
    },

    qty: { type: Number, required: true, min: 1 },
    startDate: { type: Date, required: true },
    typeOfWorkforce: {
      type: String,
      enum: ["professional", "non-professional"],
      required: true,
    },
    gender: { type: String, enum: ["male", "female", "any"], required: true },
    budget: { type: Number, required: true, min: 0 },
    budgetType: { type: String, enum: ["monthly", "yearly"], required: true },

    fullName: str,
    email: { ...str, lowercase: true },
    mobile: str,
    alternateMobile: optStr,

    companyName: str,
    companyWeb: optStr,
    companyEmail: { ...optStr, lowercase: true },
    companyGST: { ...optStr, uppercase: true },

    companyAddress: str,
    country: { ...str, default: "India" },
    state: str,
    city: str,
    pincode: str,
    landmark: optStr,

    documents: { type: [String], default: [] },
    note: optStr,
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

export const InquiryForm = mongoose.model<IInquiryForm>(
  "InquiryForm",
  inquiryFormSchema,
);
