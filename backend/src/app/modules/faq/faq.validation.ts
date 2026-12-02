import { z } from "zod";

const text = z.string().trim().min(1);

export const faqSchema = z.object({
  question: text,
  answer: text,
  isDeleted: z.boolean().optional(),
});

export const updateFaqSchema = faqSchema.partial();
