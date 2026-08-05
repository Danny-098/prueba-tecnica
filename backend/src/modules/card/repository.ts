import { PrismaService } from "../../config/database/prisma.service";

export class CardRepository {

  constructor(
    private readonly prisma: PrismaService,
  ){}

  public async findAllByUser(userId: number) {
    return this.prisma.card.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      omit: { fingerprint: true },
    });
  }

  public async findByIdForUser(id: number, userId: number) {
    return this.prisma.card.findFirst({
      where: { id, userId, deletedAt: null },
      omit: { fingerprint: true },
    });
  }

  public async create(data: {
    userId: number;
    holderName: string;
    last4: string;
    brand: string;
    expirationMonth: number;
    expirationYear: number;
    fingerprint: string;
  }) {
    return this.prisma.card.create({ data, omit: { fingerprint: true } });
  }

  public async update(id: number, userId: number, data: {
    holderName?: string;
    last4?: string;
    brand?: string;
    expirationMonth?: number;
    expirationYear?: number;
    fingerprint?: string;
  }) {
    return this.prisma.card.update({
      where: { id },
      data,
      omit: { fingerprint: true },
    });
  }

  public async softDelete(id: number) {
    return this.prisma.card.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  public async findByFingerprintForUser(fingerprint: string, userId: number) {
    return this.prisma.card.findFirst({
      where: { userId, fingerprint },
      omit: { fingerprint: true },
    });
  }

  public async reactivate(id: number, data: {
    holderName: string;
    last4: string;
    brand: string;
    expirationMonth: number;
    expirationYear: number;
    fingerprint: string;
  }) {
    return this.prisma.card.update({
      where: { id },
      data: { ...data, deletedAt: null },
      omit: { fingerprint: true },
    });
  }
}