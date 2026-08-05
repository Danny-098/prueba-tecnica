import express from "express";

import { bootstrap } from "./bootstrap/index";

const app = express();

bootstrap(app);

export default app;