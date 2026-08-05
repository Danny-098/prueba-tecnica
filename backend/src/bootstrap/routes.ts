import { Application } from "express";

import routes from "../routes/index";

export function registerRoutes(app: Application): void {
    app.use(routes);
}