import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

import { AppException } from "./app-exception";

export function exceptionHandler(
    error: unknown,
    _request: Request,
    response: Response,
    _next: NextFunction,
): void {

    if (error instanceof ZodError) {

        response.status(422).json({
            message: "Validation Error",
            errors: error.flatten().fieldErrors,
        });

        return;
    }

    if (error instanceof AppException) {

        response.status(error.statusCode).json({
            message: error.message,
            errors: error.errors,
        });

        return;
    }

    console.error(error);

    response.status(500).json({
        message: "Internal Server Error",
    });

}