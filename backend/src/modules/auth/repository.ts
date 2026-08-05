import { PrismaService } from "../../config/database/prisma.service";

export class AuthRepository {

  constructor(
    private readonly prisma: PrismaService,
  ){}

  public async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  public async findUserById(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      omit: { password: true },
    });
  }

  public async createUser(data: {
    name: string;
    email: string;
    password: string;
  }) {
    return this.prisma.user.create({
      data,
      omit: { password: true },
    });
  }

  public async createRefreshToken(userId: number, tokenHash: string, expiresAt: Date) {
    return this.prisma.refreshToken.create({
      data: { userId, tokenHash, expiresAt },
    });
  }

  public async findRefreshTokenByHash(tokenHash: string) {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  public async revokeRefreshToken(id: number) {
    return this.prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  public async revokeAllUserTokens(userId: number) {
    return this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}