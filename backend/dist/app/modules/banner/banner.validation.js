"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bannerUpdateSchema = exports.bannerSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
exports.bannerSchema = zod_1.z.object({
    title: text,
    subtitle: text,
    quoteTitle: text,
    img: text,
    isDeleted: zod_1.z.boolean().optional(),
});
exports.bannerUpdateSchema = exports.bannerSchema.partial();
