"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.galleryUpdateSchema = exports.gallerySchema = void 0;
const zod_1 = require("zod");
const galleryFields = {
    img: zod_1.z.string().optional(),
    video: zod_1.z.string().optional(),
    status: zod_1.z.enum(["active", "inactive"]),
};
// create: status defaults to active, and at least one of img / video is required
exports.gallerySchema = zod_1.z
    .object(Object.assign(Object.assign({}, galleryFields), { status: galleryFields.status.default("active") }))
    .refine((d) => Boolean(d.img || d.video), {
    message: "Please upload an image or a video",
    path: ["img"],
});
// update: every field optional
exports.galleryUpdateSchema = zod_1.z.object(galleryFields).partial();
