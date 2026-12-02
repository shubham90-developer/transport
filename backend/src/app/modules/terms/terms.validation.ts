import { z } from "zod";

const text = z.string().trim().min(1);

export const termsSchema = z.object({
  title: text,
  subTitle: text,
  shortDesc: text,
  content: text,
  isDeleted: z.boolean().optional(),
});

export const updateTermsSchema = termsSchema.partial();
