import { z } from "zod";

const text = z.string().trim().min(1);

const featureSchema = z.object({
  icon: text,
  title: text,
});

export const whyChooseUsSchema = z.object({
  title: text,
  subTitle: text,
  image: text,
  features: z.array(featureSchema).min(1, "At least one feature is required"),
  isDeleted: z.boolean().optional(),
});

export const updateWhyChooseUsSchema = whyChooseUsSchema.partial();
