import { z } from "zod";

const text = z.string().trim().min(2);

const json = (schema: z.ZodTypeAny) =>
  z.preprocess((v) => {
    if (typeof v !== "string") return v;
    try {
      return JSON.parse(v);
    } catch {
      return v;
    }
  }, schema);

const bannerFields = {
  eyebrow: text,
  title: json(z.object({ line1: text, highlight: text, line2: text })),
  subTitle: text,
  highlight: text,
  shortDesc: text,
  cta: text,
  ctaNote: z.string().trim().optional(),
  stats: json(z.array(z.object({ value: text, label: text }))),
  bgImage: z.string().optional(),
  bgVideo: z.string().optional(),
  order: z.coerce.number().int().min(0),
  status: z.enum(["active", "inactive"]),
};

export const homeBannerSchema = z.object({
  ...bannerFields,
  stats: bannerFields.stats.default([]),
  order: bannerFields.order.default(0),
  status: bannerFields.status.default("active"),
});

export const homeBannerUpdateSchema = z.object(bannerFields).partial();
