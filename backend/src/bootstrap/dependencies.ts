// src/bootstrap/dependencies.ts

import { container } from "./container";

import { PrismaService } from "../config/database/prisma.service";
import { AuthController } from "../modules/auth/controller";
import { JwtService } from "../modules/auth/services/jwt.service";
import { PasswordService } from "../modules/auth/services/password.service";
import { AuthRepository } from "../modules/auth/repository";
import { AuthService } from "../modules/auth/service";
import { CardController } from "../modules/card/controller";
import { CardRepository } from "../modules/card/repository";
import { CardService } from "../modules/card/service";
import { PaymentController } from "../modules/payment/controller";
import { PaymentProcessor } from "../modules/payment/payment-processor";
import { PaymentRepository } from "../modules/payment/repository";
import { PaymentService } from "../modules/payment/service";

container.register(PrismaService, () => new PrismaService());
container.register(PasswordService, () => new PasswordService());
container.register(JwtService, () => new JwtService());

container.register(AuthRepository, () => new AuthRepository(container.resolve(PrismaService)));
container.register(AuthService, () => new AuthService(
  container.resolve(AuthRepository),
  container.resolve(PasswordService),
  container.resolve(JwtService),
));
container.register(AuthController, () => new AuthController(container.resolve(AuthService)));

container.register(CardRepository, () => new CardRepository(container.resolve(PrismaService)));
container.register(CardService, () => new CardService(container.resolve(CardRepository)));
container.register(CardController, () => new CardController(container.resolve(CardService)));

container.register(PaymentRepository, () => new PaymentRepository(container.resolve(PrismaService)));
container.register(PaymentProcessor, () => new PaymentProcessor());
container.register(PaymentService, () => new PaymentService(
  container.resolve(PaymentRepository),
  container.resolve(CardRepository),
  container.resolve(PaymentProcessor),
));
container.register(PaymentController, () => new PaymentController(container.resolve(PaymentService)));