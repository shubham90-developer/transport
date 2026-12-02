import { z } from "zod";

const text = z.string().trim().min(1);
const statusEnum = z.enum(["active", "inactive"]);

export const careerSchema = z.object({
  jobTitle: text,
  location: text,
  shortDesc: text,
  img: text,
  jobPostedDate: text,
  jobType: text,
  role: text,
  responsibility: text,
  category: text,
  status: statusEnum.default("active"),
  isDeleted: z.boolean().optional(),
});

// defined explicitly so `status` doesn't get a default on update
export const careerUpdateSchema = z.object({
  jobTitle: text.optional(),
  location: text.optional(),
  shortDesc: text.optional(),
  img: text.optional(),
  jobPostedDate: text.optional(),
  jobType: text.optional(),
  role: text.optional(),
  responsibility: text.optional(),
  category: text.optional(),
  status: statusEnum.optional(),
  isDeleted: z.boolean().optional(),
});
