import { z } from "zod";

const text = z.string().trim().min(1);

export const counterSchema = z.object({
  title: text,
  subtitle: text,
  HappyClients: text,
  Cities: text,
  ClientSatisfaction: text,
  isDeleted: z.boolean().optional(),
});

export const updateCounterSchema = counterSchema.partial();
