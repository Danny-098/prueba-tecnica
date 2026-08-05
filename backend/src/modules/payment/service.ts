import { NotFoundException } from "../../exceptions/not-found-exception";
import { CardRepository } from "../card/repository";
import { PaymentProcessor } from "./payment-processor";
import { PaymentRepository } from "./repository";
import { CreatePaymentDTO } from "./schemas/create-payment.schema";

export class PaymentService {

  constructor(
    private readonly repository: PaymentRepository,
    private readonly cardRepository: CardRepository,
    private readonly processor: PaymentProcessor,
  ) {}

  public async index(userId: number) {
    return this.repository.findAllByUser(userId);
  }

  public async show(id: number, userId: number) {
    const payment = await this.repository.findByIdForUser(id, userId);

    if (!payment) {
      throw new NotFoundException("Pago no encontrado");
    }

    return payment;
  }

  public async store(dto: CreatePaymentDTO, userId: number) {
    const card = await this.cardRepository.findByIdForUser(dto.cardId, userId);

    if (!card) {
      throw new NotFoundException("Tarjeta no encontrada");
    }

    const result = await this.processor.process(dto.amount);

    return this.repository.create({
      userId,
      cardId: card.id,
      amount: dto.amount,
      currency: "MXN",
      status: result.status,
      transactionId: result.transactionId,
      description: dto.description ?? null,
    });
  }

}