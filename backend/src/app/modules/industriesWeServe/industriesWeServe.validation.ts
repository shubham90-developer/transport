import { z } from "zod";

const text = z.string().trim().min(1);

const industrySchema = z.object({
  title: text,
  subTitle: text,
  img: text,
});

export const industriesWeServeSchema = z.object({
  title: text,
  subtitle: text,
  shortdesc: text,
  titleDesc: text,
  industries: z
    .array(industrySchema)
    .min(1, "At least one industry is required"),
});

// industries is replaced as a whole, so every item must still be complete
export const industriesWeServeUpdateSchema = industriesWeServeSchema.partial();
