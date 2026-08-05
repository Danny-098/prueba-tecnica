import { Router } from "express";
import rateLimit from "express-rate-limit";

import { container } from "../../bootstrap/container";
import { env } from "../../config/env";
import { authenticate } from "../../middlewares/authenticate";
import { validate } from "../../middlewares/validate";
import { AuthController } from "./controller";
import { LoginSchema } from "./schemas/login.schema";
import { RefreshSchema } from "./schemas/refresh.schema";
import { RegisterSchema } from "./schemas/register.schema";

const controller = container.resolve(AuthController);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.AUTH_RATE_LIMIT,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Demasiados intentos, intente de nuevo más tarde" },
});

const router = Router();

router.post("/register", authLimiter, validate({ body: RegisterSchema }), controller.register);

router.post("/login", authLimiter, validate({ body: LoginSchema }), controller.login);

router.post("/refresh", authLimiter, validate({ body: RefreshSchema }), controller.refresh);

router.post("/logout", validate({ body: RefreshSchema }), controller.logout);

router.get("/me", authenticate, controller.me);

export default router;