import { z } from "zod";

export const CardIdSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "El id debe ser numérico")
    .transform(Number),
});