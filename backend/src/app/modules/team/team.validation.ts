import { z } from "zod";

const text = z.string().trim().min(1);
const statusEnum = z.enum(["active", "inactive"]);

export const teamSchema = z.object({
  name: text,
  designation: text,
  image: text,
  status: statusEnum.default("active"),
});

// defined explicitly so `status` doesn't get a default on update
export const teamUpdateSchema = z.object({
  name: text.optional(),
  designation: text.optional(),
  image: text.optional(),
  status: statusEnum.optional(),
});
