"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalFootprintUpdateSchema = exports.globalFootprintSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1);
exports.globalFootprintSchema = zod_1.z.object({
    title: text,
    subtitle: text,
    shortdesc: text,
    img: text,
    country: text,
    location: text,
    headquarters: text,
    ofcDesc: text,
});
exports.globalFootprintUpdateSchema = exports.globalFootprintSchema.partial();
