import { Application } from "express";

import { registerExceptions } from "./exceptions";
import { registerMiddlewares } from "./middlewares";
import { registerRoutes } from "./routes";

export function bootstrap(app: Application): void {
    registerMiddlewares(app);
    registerRoutes(app);
    registerExceptions(app);
}