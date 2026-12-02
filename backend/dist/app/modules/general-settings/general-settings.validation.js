"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateGeneralSettingsSchema = void 0;
const zod_1 = require("zod");
// "" is allowed on every field so it can be cleared
const optionalText = (max = 2000) => zod_1.z.string().trim().max(max).optional();
const optionalUrl = zod_1.z
    .union([zod_1.z.literal(""), zod_1.z.string().trim().url("Enter a valid URL")])
    .optional();
const optionalEmail = zod_1.z
    .union([zod_1.z.literal(""), zod_1.z.string().trim().email("Enter a valid email")])
    .optional();
const optionalPhone = zod_1.z
    .union([
    zod_1.z.literal(""),
    zod_1.z
        .string()
        .trim()
        .regex(/^[+()\d\s-]{6,25}$/, "Enter a valid phone number"),
])
    .optional();
// accepts a pasted <iframe ...> or just the URL, and stores only the src
const mapEmbed = zod_1.z
    .string()
    .trim()
    .optional()
    .transform((v) => {
    var _a;
    if (!v)
        return v;
    const src = (_a = v.match(/src=["']([^"']+)["']/i)) === null || _a === void 0 ? void 0 : _a[1];
    return src !== null && src !== void 0 ? src : v;
});
exports.updateGeneralSettingsSchema = zod_1.z.object({
    logo: zod_1.z.string().optional(),
    favicon: zod_1.z.string().optional(),
    mobileNo: optionalPhone,
    alternateMobileNo: optionalPhone,
    mail: optionalEmail,
    alternateEmail: optionalEmail,
    address: optionalText(),
    addressIframe: mapEmbed,
    workingHrs: optionalText(),
    facebook: optionalUrl,
    instagram: optionalUrl,
    linkedin: optionalUrl,
    twitter: optionalUrl,
    youtube: optionalUrl,
    whatsApp: optionalText(100),
    footerDesc: optionalText(),
    footerCopyrights: optionalText(),
});
