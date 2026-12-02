"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.careerUpdateSchema = exports.careerSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
const statusEnum = zod_1.z.enum(["active", "inactive"]);
exports.careerSchema = zod_1.z.object({
    jobTitle: text,
    location: text,
    shortDesc: text,
    img: text,
    jobPostedDate: text,
    jobType: text,
    role: text,
    responsibility: text,
    category: text,
    status: statusEnum.default("active"),
    isDeleted: zod_1.z.boolean().optional(),
});
// defined explicitly so `status` doesn't get a default on update
exports.careerUpdateSchema = zod_1.z.object({
    jobTitle: text.optional(),
    location: text.optional(),
    shortDesc: text.optional(),
    img: text.optional(),
    jobPostedDate: text.optional(),
    jobType: text.optional(),
    role: text.optional(),
    responsibility: text.optional(),
    category: text.optional(),
    status: statusEnum.optional(),
    isDeleted: zod_1.z.boolean().optional(),
});
