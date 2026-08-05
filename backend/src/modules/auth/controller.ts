import { Request, Response } from "express";

import { AuthenticatedRequest } from "../../types/auth";
import { AuthService } from "./service";

export class AuthController {

  constructor(
    private readonly service: AuthService,
  ) {}

  public register = async (
    req: Request,
    res: Response,
  ) => {
    const tokens = await this.service.register(req.body);
    res.status(201).json(tokens);
  };

  public login = async (
    req: Request,
    res: Response,
  ) => {
    const tokens = await this.service.login(req.body);
    res.json(tokens);
  };

  public refresh = async (
    req: Request,
    res: Response,
  ) => {
    const tokens = await this.service.refresh(req.body);
    res.json(tokens);
  };

  public logout = async (
    req: Request,
    res: Response,
  ) => {
    await this.service.logout(req.body.refreshToken);
    res.status(204).send();
  };

  public me = async (
    req: Request,
    res: Response,
  ) => {
    res.json((req as AuthenticatedRequest).user);
  };

}