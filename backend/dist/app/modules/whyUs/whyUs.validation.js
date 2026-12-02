"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateWhyChooseUsSchema = exports.whyChooseUsSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
const featureSchema = zod_1.z.object({
    icon: text,
    title: text,
});
exports.whyChooseUsSchema = zod_1.z.object({
    title: text,
    subTitle: text,
    image: text,
    features: zod_1.z.array(featureSchema).min(1, "At least one feature is required"),
    isDeleted: zod_1.z.boolean().optional(),
});
exports.updateWhyChooseUsSchema = exports.whyChooseUsSchema.partial();
