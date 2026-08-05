import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.APP_PORT) || 3000,
  NODE_ENV: process.env.APP_ENV || "development",
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_ACCESS_TTL: process.env.JWT_ACCESS_TTL ?? "15m",
  JWT_REFRESH_TTL: process.env.JWT_REFRESH_TTL ?? "7d",
  AUTH_RATE_LIMIT: Number(process.env.AUTH_RATE_LIMIT) || 10,
  PAYMENT_SERVICE_URL: process.env.PAYMENT_SERVICE_URL ?? "http://127.0.0.1:8000",
  CARD_FINGERPRINT_SECRET: process.env.CARD_FINGERPRINT_SECRET ?? process.env.JWT_SECRET,
};
