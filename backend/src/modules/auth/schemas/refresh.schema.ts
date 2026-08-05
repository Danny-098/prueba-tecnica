import { z } from "zod";

export const RefreshSchema = z.object({
  refreshToken: z.string().min(1, "El refresh token es requerido"),
});

export type RefreshDTO = z.infer<typeof RefreshSchema>;