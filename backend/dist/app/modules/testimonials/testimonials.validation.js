"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.testimonialsUpdateSchema = exports.testimonialsSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
exports.testimonialsSchema = zod_1.z.object({
    clientName: text,
    designation: text,
    desc: text,
    rating: text,
    img: text,
});
exports.testimonialsUpdateSchema = exports.testimonialsSchema.partial();
