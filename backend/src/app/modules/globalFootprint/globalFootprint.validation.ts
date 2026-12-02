import { z } from "zod";

const text = z.string().trim().min(1);

export const globalFootprintSchema = z.object({
  title: text,
  subtitle: text,
  shortdesc: text,
  img: text,
  country: text,
  location: text,
  headquarters: text,
  ofcDesc: text,
});

export const globalFootprintUpdateSchema = globalFootprintSchema.partial();
