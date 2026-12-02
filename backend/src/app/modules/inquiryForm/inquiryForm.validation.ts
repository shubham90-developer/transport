import { z } from "zod";

const text = z.string().trim().min(1);

// form-data sends "" for empty optional inputs
const emptyToUndefined = (v: unknown) =>
  v === "" || v === null ? undefined : v;

const phone = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number");

const optionalText = z.preprocess(
  emptyToUndefined,
  z.string().trim().optional(),
);
const optionalEmail = z.preprocess(
  emptyToUndefined,
  z.string().trim().email("Enter a valid email").optional(),
);
const optionalUrl = z.preprocess(
  emptyToUndefined,
  z.string().trim().url("Enter a valid URL").optional(),
);
const optionalPhone = z.preprocess(emptyToUndefined, phone.optional());

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid service id");

export const inquiryFormSchema = z.object({
  services: z.array(objectId).min(1, "Select at least one service"),
  requirements: z.enum(["urgent", "not_urgent", "just_checking"]),

  qty: z.coerce.number().int().min(1, "At least 1 person is required"),
  startDate: z.coerce.date(),
  typeOfWorkforce: z.enum(["professional", "non-professional"]),
  gender: z.enum(["male", "female", "any"]),
  budget: z.coerce.number().min(0, "Budget must be positive"),
  budgetType: z.enum(["monthly", "yearly"]),

  fullName: text,
  email: z.string().trim().email("Enter a valid email"),
  mobile: phone,
  alternateMobile: optionalPhone,

  companyName: text,
  companyWeb: optionalUrl,
  companyEmail: optionalEmail,
  companyGST: optionalText,

  companyAddress: text,
  country: text.default("India"),
  state: text,
  city: text,
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  landmark: optionalText,

  documents: z.array(z.string()).max(5, "Maximum 5 files allowed").default([]),
  note: optionalText,
});
