import express, { Application } from "express";

export function registerMiddlewares(app: Application): void {
    app.disable("x-powered-by");
    app.use(express.json());
    app.use(
        express.urlencoded({
            extended: true,
        }),
    );
}