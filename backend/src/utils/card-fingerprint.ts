import { createHmac } from "node:crypto";

import { env } from "../config/env";

/**
 * Huella HMAC-SHA256 del número de tarjeta normalizado (sin espacios ni guiones).
 * Permite detectar tarjetas duplicadas sin almacenar el PAN completo: la huella
 * es unidireccional y, al usar un secreto de servidor, no es reversible en la
 * práctica (sin tabla rainbow ni fuerza bruta viable sobre el espacio del PAN).
 */
export function buildCardFingerprint(normalizedNumber: string): string {
  const secret = env.CARD_FINGERPRINT_SECRET;

  if (!secret) {
    throw new Error("CARD_FINGERPRINT_SECRET is not defined. Check your .env file.");
  }

  return createHmac("sha256", secret)
    .update(normalizedNumber)
    .digest("hex");
}