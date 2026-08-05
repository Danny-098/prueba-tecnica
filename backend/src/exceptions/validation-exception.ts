import { AppException } from "./app-exception";

export class ValidationException extends AppException {

    constructor(errors: unknown) {
        super(
            "Validation Error",
            422,
            errors,
        );
    }

}