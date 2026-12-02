import { z } from "zod";

const text = z.string().trim().min(1);

const highlightSchema = z.object({
  title: text,
});

const overviewValueSchema = z.object({
  title: text,
  shortDesc: text,
});

const coreValueSchema = z.object({
  icon: text,
  title: text,
  shortDesc: text,
});

export const aboutUsSchema = z.object({
  title: text,
  subTitle: text,
  shortDesc: text,
  img: text,
  imgOverTitle: text,
  values: z.array(highlightSchema).optional(),

  overviewTitle: text,
  overviewSubTitle: text,
  overviewShortDesc: text,
  overviewDesc: text,
  overviewValues: z.array(overviewValueSchema).optional(),

  corrvalueTitle: text,
  corrvalueSubTitle: text,
  corrvalue: z.array(coreValueSchema).optional(),

  isDeleted: z.boolean().optional(),
});

// arrays are replaced as a whole, so every item must still be complete
export const aboutUsUpdateSchema = aboutUsSchema.partial();
