import { z } from "zod";

const statusEnum = z.enum(["active", "inactive"]);

export const clientsSchema = z.object({
  logo: z.string().trim().min(1, "Logo is required"),
  status: statusEnum.default("active"),
});

// logo and status are both optional on update, and status gets no default
export const clientsUpdateSchema = z.object({
  logo: z.string().trim().min(1).optional(),
  status: statusEnum.optional(),
});
