import { z } from "zod";

import { isValidLuhn, normalizeCardNumber } from "../card-utils";

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth() + 1;

const CardNumberSchema = z
  .string()
  .transform(normalizeCardNumber)
  .refine(
    (value) => /^\d{13,19}$/.test(value),
    "El número de tarjeta debe tener entre 13 y 19 dígitos",
  )
  .refine(isValidLuhn, "El número de tarjeta no es válido (Luhn)");

export const UpdateCardSchema = z
  .object({
    holderName: z
      .string()
      .min(2, "El nombre del titular debe tener al menos 2 caracteres")
      .max(100)
      .optional(),

    number: CardNumberSchema.optional(),

    expirationMonth: z
      .number()
      .int()
      .min(1)
      .max(12)
      .optional(),

    expirationYear: z
      .number()
      .int()
      .min(currentYear, `El año de expiración debe ser ${currentYear} o posterior`)
      .optional(),
  })
  .refine(
    (data) => {
      const year = data.expirationYear;
      const month = data.expirationMonth;

      if (year === undefined || month === undefined) {
        return true;
      }

      return year > currentYear || (year === currentYear && month >= currentMonth);
    },
    {
      message: "La tarjeta ya está expirada",
      path: ["expirationMonth"],
    },
  );

export type UpdateCardDTO = z.infer<typeof UpdateCardSchema>;