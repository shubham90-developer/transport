import { z } from "zod";

const text = z.string().trim().min(1);

export const bannerSchema = z.object({
  title: text,
  subtitle: text,
  quoteTitle: text,
  img: text,
  isDeleted: z.boolean().optional(),
});

export const bannerUpdateSchema = bannerSchema.partial();
