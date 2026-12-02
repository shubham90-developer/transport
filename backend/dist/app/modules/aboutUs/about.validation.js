"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aboutUsUpdateSchema = exports.aboutUsSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
const highlightSchema = zod_1.z.object({
    title: text,
});
const overviewValueSchema = zod_1.z.object({
    title: text,
    shortDesc: text,
});
const coreValueSchema = zod_1.z.object({
    icon: text,
    title: text,
    shortDesc: text,
});
exports.aboutUsSchema = zod_1.z.object({
    title: text,
    subTitle: text,
    shortDesc: text,
    img: text,
    imgOverTitle: text,
    values: zod_1.z.array(highlightSchema).optional(),
    overviewTitle: text,
    overviewSubTitle: text,
    overviewShortDesc: text,
    overviewDesc: text,
    overviewValues: zod_1.z.array(overviewValueSchema).optional(),
    corrvalueTitle: text,
    corrvalueSubTitle: text,
    corrvalue: zod_1.z.array(coreValueSchema).optional(),
    isDeleted: zod_1.z.boolean().optional(),
});
// arrays are replaced as a whole, so every item must still be complete
exports.aboutUsUpdateSchema = exports.aboutUsSchema.partial();
