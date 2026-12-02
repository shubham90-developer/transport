"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.servicesUpdateSchema = exports.servicesSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
const keyPointSchema = zod_1.z.object({
    icon: text,
    title: text,
    subtitle: text,
});
const whatsIncludeSchema = zod_1.z.object({
    img: text,
    title: text,
    subtitle: text,
});
const placeSchema = zod_1.z.object({ title: text });
const howItWorksSchema = zod_1.z.object({
    icon: text,
    title: text,
    subtitle: text,
});
exports.servicesSchema = zod_1.z.object({
    icon: text,
    title: text,
    subtitle: text,
    shortdesc: text,
    desc: text,
    vectorImg: text,
    img: text,
    keyPoints: zod_1.z.array(keyPointSchema).optional(),
    whatsInclude: zod_1.z.array(whatsIncludeSchema).optional(),
    placeTitle: text,
    placeSubTitle: text,
    places: zod_1.z.array(placeSchema).optional(),
    howItWorkTitle: text,
    howItWorkSubTitle: text,
    howItWorks: zod_1.z.array(howItWorksSchema).optional(),
});
// arrays are replaced as a whole, so every item must still be complete
exports.servicesUpdateSchema = exports.servicesSchema.partial();
