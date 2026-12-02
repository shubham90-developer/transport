import { z } from "zod";

// "" is allowed on every field so it can be cleared
const optionalText = (max = 2000) => z.string().trim().max(max).optional();

const optionalUrl = z
  .union([z.literal(""), z.string().trim().url("Enter a valid URL")])
  .optional();

const optionalEmail = z
  .union([z.literal(""), z.string().trim().email("Enter a valid email")])
  .optional();

const optionalPhone = z
  .union([
    z.literal(""),
    z
      .string()
      .trim()
      .regex(/^[+()\d\s-]{6,25}$/, "Enter a valid phone number"),
  ])
  .optional();

// accepts a pasted <iframe ...> or just the URL, and stores only the src
const mapEmbed = z
  .string()
  .trim()
  .optional()
  .transform((v) => {
    if (!v) return v;
    const src = v.match(/src=["']([^"']+)["']/i)?.[1];
    return src ?? v;
  });

export const updateGeneralSettingsSchema = z.object({
  logo: z.string().optional(),
  favicon: z.string().optional(),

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
