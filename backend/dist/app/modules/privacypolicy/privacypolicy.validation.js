"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePrivacySchema = exports.privacySchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
exports.privacySchema = zod_1.z.object({
    title: text,
    subTitle: text,
    shortDesc: text,
    content: text,
    isDeleted: zod_1.z.boolean().optional(),
});
exports.updatePrivacySchema = exports.privacySchema.partial();
