import { z } from "zod";

export const CreatePaymentSchema = z.object({
  cardId: z
    .number()
    .int("El id de la tarjeta debe ser un entero")
    .positive("El id de la tarjeta debe ser positivo"),

  amount: z
    .number("El monto es requerido")
    .positive("El monto debe ser mayor a cero")
    .max(999999.99, "El monto no puede superar 999,999.99")
    .multipleOf(0.01, "El monto admite máximo 2 decimales"),

  description: z
    .string()
    .max(255, "La descripción no puede superar 255 caracteres")
    .optional(),
});

export type CreatePaymentDTO = z.infer<typeof CreatePaymentSchema>;