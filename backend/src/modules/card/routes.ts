import { Router } from "express";

import { container } from "../../bootstrap/container";
import { authenticate } from "../../middlewares/authenticate";
import { validate } from "../../middlewares/validate";
import { CardIdSchema } from "./schemas/card-id.schema";
import { CreateCardSchema } from "./schemas/create-card.schema";
import { UpdateCardSchema } from "./schemas/update-card.schema";
import { CardController } from "./controller";

const controller = container.resolve(CardController);

const router = Router();

router.use(authenticate);

router.get("/", controller.index);

router.post("/", validate({ body: CreateCardSchema }), controller.store);

router.get("/:id", validate({ params: CardIdSchema }), controller.show);

router.patch(
  "/:id",
  validate({ params: CardIdSchema, body: UpdateCardSchema }),
  controller.update,
);

router.delete("/:id", validate({ params: CardIdSchema }), controller.remove);

export default router;