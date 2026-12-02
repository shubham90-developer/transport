"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.blogUpdateSchema = exports.blogSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
const statusEnum = zod_1.z.enum(["active", "inactive"]);
exports.blogSchema = zod_1.z.object({
    title: text,
    subtitle: text,
    badge: text,
    img: text,
    shortDesc: text,
    desc: text,
    quote: text,
    responsibility: text,
    category: text,
    status: statusEnum.default("active"),
    isDeleted: zod_1.z.boolean().optional(),
});
// defined explicitly so `status` doesn't get a default on update
exports.blogUpdateSchema = zod_1.z.object({
    title: text.optional(),
    subtitle: text.optional(),
    badge: text.optional(),
    img: text.optional(),
    shortDesc: text.optional(),
    desc: text.optional(),
    quote: text.optional(),
    responsibility: text.optional(),
    category: text.optional(),
    status: statusEnum.optional(),
    isDeleted: zod_1.z.boolean().optional(),
});
