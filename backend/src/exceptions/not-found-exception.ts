import { AppException } from "./app-exception";

export class NotFoundException extends AppException {

    constructor(message = "Resource not found") {
        super(message, 404);
    }

}