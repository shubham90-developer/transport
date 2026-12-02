"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.teamUpdateSchema = exports.teamSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
const statusEnum = zod_1.z.enum(["active", "inactive"]);
exports.teamSchema = zod_1.z.object({
    name: text,
    designation: text,
    image: text,
    status: statusEnum.default("active"),
});
// defined explicitly so `status` doesn't get a default on update
exports.teamUpdateSchema = zod_1.z.object({
    name: text.optional(),
    designation: text.optional(),
    image: text.optional(),
    status: statusEnum.optional(),
});
