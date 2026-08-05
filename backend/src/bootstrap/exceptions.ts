import { Application } from "express";

import { exceptionHandler } from "../exceptions/handler";

export function registerExceptions(app: Application): void {
    app.use(exceptionHandler);
}