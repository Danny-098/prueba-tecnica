import { Router } from "express";

import { container } from "../../bootstrap/container";
import { authenticate } from "../../middlewares/authenticate";
import { validate } from "../../middlewares/validate";
import { PaymentController } from "./controller";
import { CreatePaymentSchema } from "./schemas/create-payment.schema";
import { PaymentIdSchema } from "./schemas/payment-id.schema";

const controller = container.resolve(PaymentController);

const router = Router();

router.use(authenticate);

router.get("/", controller.index);

router.post("/", validate({ body: CreatePaymentSchema }), controller.store);

router.get("/:id", validate({ params: PaymentIdSchema }), controller.show);

export default router;