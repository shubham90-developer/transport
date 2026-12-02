"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTermsSchema = exports.termsSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
exports.termsSchema = zod_1.z.object({
    title: text,
    subTitle: text,
    shortDesc: text,
    content: text,
    isDeleted: zod_1.z.boolean().optional(),
});
exports.updateTermsSchema = exports.termsSchema.partial();
