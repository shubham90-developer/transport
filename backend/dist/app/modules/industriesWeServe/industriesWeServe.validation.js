"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.industriesWeServeUpdateSchema = exports.industriesWeServeSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
const industrySchema = zod_1.z.object({
    title: text,
    subTitle: text,
    img: text,
});
exports.industriesWeServeSchema = zod_1.z.object({
    title: text,
    subtitle: text,
    shortdesc: text,
    titleDesc: text,
    industries: zod_1.z
        .array(industrySchema)
        .min(1, "At least one industry is required"),
});
// industries is replaced as a whole, so every item must still be complete
exports.industriesWeServeUpdateSchema = exports.industriesWeServeSchema.partial();
