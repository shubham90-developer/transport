import { z } from "zod";

const text = z.string().trim().min(1);
const statusEnum = z.enum(["active", "inactive"]);

export const blogSchema = z.object({
  title: text,
  subtitle: text,
  badge: text,
  img: text,
  shortDesc: text,
  desc: text,
  quote: text,
  responsibility: text,
  category: text,
  status: statusEnum.default("active"),
  isDeleted: z.boolean().optional(),
});

// defined explicitly so `status` doesn't get a default on update
export const blogUpdateSchema = z.object({
  title: text.optional(),
  subtitle: text.optional(),
  badge: text.optional(),
  img: text.optional(),
  shortDesc: text.optional(),
  desc: text.optional(),
  quote: text.optional(),
  responsibility: text.optional(),
  category: text.optional(),
  status: statusEnum.optional(),
  isDeleted: z.boolean().optional(),
});
