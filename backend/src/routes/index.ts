import { Router } from "express";
import authRoutes from "../modules/auth/routes";
import cardRoutes from "../modules/card/routes";
import paymentRoutes from "../modules/payment/routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/cards", cardRoutes);
router.use("/payments", paymentRoutes);

router.get("/", (_request, response) => {
    response.json({
        message: "API de prueba técnica — sistema de pagos",
    });

});

export default router;
