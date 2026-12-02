import { z } from "zod";

export const slidingTextSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
});

export const slidingTextUpdateSchema = slidingTextSchema.partial();
