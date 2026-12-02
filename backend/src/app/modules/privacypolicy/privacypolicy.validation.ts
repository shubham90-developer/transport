import { z } from "zod";

const text = z.string().trim().min(1);

export const privacySchema = z.object({
  title: text,
  subTitle: text,
  shortDesc: text,
  content: text,
  isDeleted: z.boolean().optional(),
});

export const updatePrivacySchema = privacySchema.partial();
