import { Request, Response } from "express";

import { AuthenticatedRequest } from "../../types/auth";
import { PaymentService } from "./service";

export class PaymentController {

  constructor(
    private readonly service: PaymentService,
  ) {}

  public index = async (
    req: Request,
    res: Response,
  ) => {
    const payments = await this.service.index((req as AuthenticatedRequest).user.id);
    res.json(payments);
  };

  public store = async (
    req: Request,
    res: Response,
  ) => {
    const payment = await this.service.store(req.body, (req as AuthenticatedRequest).user.id);
    res.status(201).json(payment);
  };

  public show = async (
    req: Request,
    res: Response,
  ) => {
    const payment = await this.service.show(Number(req.params.id), (req as AuthenticatedRequest).user.id);
    res.json(payment);
  };

}