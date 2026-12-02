"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.slidingTextUpdateSchema = exports.slidingTextSchema = void 0;
const zod_1 = require("zod");
exports.slidingTextSchema = zod_1.z.object({
    title: zod_1.z.string().trim().min(1, "Title is required"),
});
exports.slidingTextUpdateSchema = exports.slidingTextSchema.partial();
