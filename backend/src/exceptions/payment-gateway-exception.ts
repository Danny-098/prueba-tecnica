import { AppException } from "./app-exception";

export class PaymentGatewayException extends AppException {

    constructor(message = "Servicio de pagos no disponible") {
        super(message, 502);
    }

}