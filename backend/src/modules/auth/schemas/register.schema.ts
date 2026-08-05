import { z } from "zod";

export const RegisterSchema = z
  .object({
    name: z
      .string()
      .min(3, "El nombre debe tener al menos 3 caracteres")
      .max(100),

    email: z
      .email("Correo inválido"),

    password: z
      .string()
      .min(8, "La contraseña debe tener mínimo 8 caracteres")
      .max(72, "La contraseña no puede superar 72 caracteres"),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export type RegisterDTO = z.infer<typeof RegisterSchema>;
