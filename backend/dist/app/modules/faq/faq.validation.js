"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateFaqSchema = exports.faqSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
exports.faqSchema = zod_1.z.object({
    question: text,
    answer: text,
    isDeleted: zod_1.z.boolean().optional(),
});
exports.updateFaqSchema = exports.faqSchema.partial();
