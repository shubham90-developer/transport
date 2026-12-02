import { z } from "zod";

const text = z.string().trim().min(1);

export const testimonialsSchema = z.object({
  clientName: text,
  designation: text,
  desc: text,
  rating: text,
  img: text,
});

export const testimonialsUpdateSchema = testimonialsSchema.partial();
