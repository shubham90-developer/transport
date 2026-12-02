"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clientsUpdateSchema = exports.clientsSchema = void 0;
const zod_1 = require("zod");
const statusEnum = zod_1.z.enum(["active", "inactive"]);
exports.clientsSchema = zod_1.z.object({
    logo: zod_1.z.string().trim().min(1, "Logo is required"),
    status: statusEnum.default("active"),
});
// logo and status are both optional on update, and status gets no default
exports.clientsUpdateSchema = zod_1.z.object({
    logo: zod_1.z.string().trim().min(1).optional(),
    status: statusEnum.optional(),
});
