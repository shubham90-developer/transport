import { z } from "zod";

const text = z.string().trim().min(1);

const keyPointSchema = z.object({
  icon: text,
  title: text,
  subtitle: text,
});

const whatsIncludeSchema = z.object({
  img: text,
  title: text,
  subtitle: text,
});

const placeSchema = z.object({ title: text });

const howItWorksSchema = z.object({
  icon: text,
  title: text,
  subtitle: text,
});

export const servicesSchema = z.object({
  icon: text,
  title: text,
  subtitle: text,
  shortdesc: text,
  desc: text,
  vectorImg: text,
  img: text,
  keyPoints: z.array(keyPointSchema).optional(),
  whatsInclude: z.array(whatsIncludeSchema).optional(),
  placeTitle: text,
  placeSubTitle: text,
  places: z.array(placeSchema).optional(),
  howItWorkTitle: text,
  howItWorkSubTitle: text,
  howItWorks: z.array(howItWorksSchema).optional(),
});

// arrays are replaced as a whole, so every item must still be complete
export const servicesUpdateSchema = servicesSchema.partial();
