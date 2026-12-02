import { z } from "zod";

const galleryFields = {
  img: z.string().optional(),
  video: z.string().optional(),
  status: z.enum(["active", "inactive"]),
};

// create: status defaults to active, and at least one of img / video is required
export const gallerySchema = z
  .object({
    ...galleryFields,
    status: galleryFields.status.default("active"),
  })
  .refine((d) => Boolean(d.img || d.video), {
    message: "Please upload an image or a video",
    path: ["img"],
  });

// update: every field optional
export const galleryUpdateSchema = z.object(galleryFields).partial();
