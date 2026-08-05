import { PrismaService } from "../../config/database/prisma.service";

const cardSelect = {
  id: true,
  holderName: true,
  last4: true,
  brand: true,
} as const;

export class PaymentRepository {

  constructor(
    private readonly prisma: PrismaService,
  ){}

  public async create(data: {
    userId: number;
    cardId: number;
    amount: number;
    currency: string;
    status: string;
    transactionId: string | null;
    description: string | null;
  }) {
    return this.prisma.payment.create({
      data,
      include: { card: { select: cardSelect } },
    });
  }

  public async findAllByUser(userId: number) {
    return this.prisma.payment.findMany({
      where: { userId },
      include: { card: { select: cardSelect } },
      orderBy: { createdAt: "desc" },
    });
  }

  public async findByIdForUser(id: number, userId: number) {
    return this.prisma.payment.findFirst({
      where: { id, userId },
      include: { card: { select: cardSelect } },
    });
  }
}