"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.homeBannerUpdateSchema = exports.homeBannerSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(2);
const json = (schema) => zod_1.z.preprocess((v) => {
    if (typeof v !== "string")
        return v;
    try {
        return JSON.parse(v);
    }
    catch (_a) {
        return v;
    }
}, schema);
const bannerFields = {
    eyebrow: text,
    title: json(zod_1.z.object({ line1: text, highlight: text, line2: text })),
    subTitle: text,
    highlight: text,
    shortDesc: text,
    cta: text,
    ctaNote: zod_1.z.string().trim().optional(),
    stats: json(zod_1.z.array(zod_1.z.object({ value: text, label: text }))),
    bgImage: zod_1.z.string().optional(),
    bgVideo: zod_1.z.string().optional(),
    order: zod_1.z.coerce.number().int().min(0),
    status: zod_1.z.enum(["active", "inactive"]),
};
exports.homeBannerSchema = zod_1.z.object(Object.assign(Object.assign({}, bannerFields), { stats: bannerFields.stats.default([]), order: bannerFields.order.default(0), status: bannerFields.status.default("active") }));
exports.homeBannerUpdateSchema = zod_1.z.object(bannerFields).partial();
