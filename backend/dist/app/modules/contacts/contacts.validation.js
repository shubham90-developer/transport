"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactSchema = void 0;
const zod_1 = require("zod");
exports.contactSchema = zod_1.z.object({
    fullName: zod_1.z
        .string()
        .trim()
        .min(2, "Full name must be at least 2 characters")
        .max(100),
    emailAddress: zod_1.z
        .string()
        .trim()
        .toLowerCase()
        .email("Enter a valid email address")
        .max(150),
    // digits, spaces, +, -, parentheses (works for UAE numbers like +971 50 123 4567)
    phone: zod_1.z
        .string()
        .trim()
        .regex(/^[+()\d\s-]{6,25}$/, "Enter a valid phone number"),
    message: zod_1.z
        .string()
        .trim()
        .min(5, "Message must be at least 5 characters")
        .max(2000),
});
