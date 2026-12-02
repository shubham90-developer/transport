"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCounterSchema = exports.counterSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
exports.counterSchema = zod_1.z.object({
    title: text,
    subtitle: text,
    HappyClients: text,
    Cities: text,
    ClientSatisfaction: text,
    isDeleted: zod_1.z.boolean().optional(),
});
exports.updateCounterSchema = exports.counterSchema.partial();
