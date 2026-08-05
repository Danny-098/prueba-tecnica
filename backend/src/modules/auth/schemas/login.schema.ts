import { z } from "zod";

export const LoginSchema = z.object({
  email: z.email("Correo inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

export type LoginDTO = z.infer<typeof LoginSchema>;