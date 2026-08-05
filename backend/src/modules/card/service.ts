import { ConflictException } from "../../exceptions/conflict-exception";
import { NotFoundException } from "../../exceptions/not-found-exception";
import { buildCardFingerprint } from "../../utils/card-fingerprint";
import { detectBrand, getLast4 } from "./card-utils";
import { CardRepository } from "./repository";
import { CreateCardDTO } from "./schemas/create-card.schema";
import { UpdateCardDTO } from "./schemas/update-card.schema";

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object"
    && error !== null
    && (error as { code?: unknown }).code === "P2002";
}

export class CardService {

  constructor(
    private readonly repository: CardRepository,
  ) {}

  public async index(userId: number) {
    return this.repository.findAllByUser(userId);
  }

  public async store(dto: CreateCardDTO, userId: number) {
    const last4 = getLast4(dto.number);
    const brand = detectBrand(dto.number);
    const fingerprint = buildCardFingerprint(dto.number);

    const existing = await this.repository.findByFingerprintForUser(fingerprint, userId);

    if (existing) {
      if (existing.deletedAt === null) {
        throw new ConflictException("Ya tienes registrada esta tarjeta");
      }

      return this.repository.reactivate(existing.id, {
        holderName: dto.holderName,
        last4,
        brand,
        expirationMonth: dto.expirationMonth,
        expirationYear: dto.expirationYear,
        fingerprint,
      });
    }

    try {
      return await this.repository.create({
        userId,
        holderName: dto.holderName,
        last4,
        brand,
        expirationMonth: dto.expirationMonth,
        expirationYear: dto.expirationYear,
        fingerprint,
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException("Ya tienes registrada esta tarjeta");
      }

      throw error;
    }
  }

  public async show(id: number, userId: number) {
    const card = await this.repository.findByIdForUser(id, userId);

    if (!card) {
      throw new NotFoundException("Tarjeta no encontrada");
    }

    return card;
  }

  public async update(id: number, dto: UpdateCardDTO, userId: number) {
    await this.show(id, userId);

    const data: {
      holderName?: string;
      last4?: string;
      brand?: string;
      expirationMonth?: number;
      expirationYear?: number;
      fingerprint?: string;
    } = {
      ...(dto.holderName !== undefined && { holderName: dto.holderName }),
      ...(dto.expirationMonth !== undefined && { expirationMonth: dto.expirationMonth }),
      ...(dto.expirationYear !== undefined && { expirationYear: dto.expirationYear }),
    };

    if (dto.number !== undefined) {
      data.last4 = getLast4(dto.number);
      data.brand = detectBrand(dto.number);
      data.fingerprint = buildCardFingerprint(dto.number);

      const existing = await this.repository.findByFingerprintForUser(data.fingerprint, userId);

      if (existing && existing.id !== id && existing.deletedAt === null) {
        throw new ConflictException("Ya tienes registrada esta tarjeta");
      }
    }

    try {
      return await this.repository.update(id, userId, data);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException("Ya tienes registrada esta tarjeta");
      }

      throw error;
    }
  }

  public async remove(id: number, userId: number) {
    const card = await this.show(id, userId);

    await this.repository.softDelete(card.id);
  }

}