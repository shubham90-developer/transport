"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inquiryFormSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
// form-data sends "" for empty optional inputs
const emptyToUndefined = (v) => v === "" || v === null ? undefined : v;
const phone = zod_1.z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number");
const optionalText = zod_1.z.preprocess(emptyToUndefined, zod_1.z.string().trim().optional());
const optionalEmail = zod_1.z.preprocess(emptyToUndefined, zod_1.z.string().trim().email("Enter a valid email").optional());
const optionalUrl = zod_1.z.preprocess(emptyToUndefined, zod_1.z.string().trim().url("Enter a valid URL").optional());
const optionalPhone = zod_1.z.preprocess(emptyToUndefined, phone.optional());
const objectId = zod_1.z.string().regex(/^[a-f\d]{24}$/i, "Invalid service id");
exports.inquiryFormSchema = zod_1.z.object({
    services: zod_1.z.array(objectId).min(1, "Select at least one service"),
    requirements: zod_1.z.enum(["urgent", "not_urgent", "just_checking"]),
    qty: zod_1.z.coerce.number().int().min(1, "At least 1 person is required"),
    startDate: zod_1.z.coerce.date(),
    typeOfWorkforce: zod_1.z.enum(["professional", "non-professional"]),
    gender: zod_1.z.enum(["male", "female", "any"]),
    budget: zod_1.z.coerce.number().min(0, "Budget must be positive"),
    budgetType: zod_1.z.enum(["monthly", "yearly"]),
    fullName: text,
    email: zod_1.z.string().trim().email("Enter a valid email"),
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
    pincode: zod_1.z
        .string()
        .trim()
        .regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
    landmark: optionalText,
    documents: zod_1.z.array(zod_1.z.string()).max(5, "Maximum 5 files allowed").default([]),
    note: optionalText,
});
