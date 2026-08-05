import { Request, Response } from "express";

import { AuthenticatedRequest } from "../../types/auth";
import { CardService } from "./service";

function userIdOf(req: Request): number {
  return (req as AuthenticatedRequest).user.id;
}

export class CardController {

  constructor(
    private readonly service: CardService,
  ) {}

  public index = async (
    req: Request,
    res: Response,
  ) => {
    const cards = await this.service.index(userIdOf(req));
    res.json(cards);
  };

  public store = async (
    req: Request,
    res: Response,
  ) => {
    const card = await this.service.store(req.body, userIdOf(req));
    res.status(201).json(card);
  };

  public show = async (
    req: Request,
    res: Response,
  ) => {
    const card = await this.service.show(Number(req.params.id), userIdOf(req));
    res.json(card);
  };

  public update = async (
    req: Request,
    res: Response,
  ) => {
    const card = await this.service.update(Number(req.params.id), req.body, userIdOf(req));
    res.json(card);
  };

  public remove = async (
    req: Request,
    res: Response,
  ) => {
    await this.service.remove(Number(req.params.id), userIdOf(req));
    res.status(204).send();
  };

}