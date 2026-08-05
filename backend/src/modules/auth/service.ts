import { createHash } from "node:crypto";

import { env } from "../../config/env";
import { ConflictException } from "../../exceptions/conflict-exception";
import { UnauthorizedException } from "../../exceptions/unauthorized-exception";
import { addDuration } from "../../utils/duration";
import { JwtService } from "./services/jwt.service";
import { PasswordService } from "./services/password.service";
import { AuthRepository } from "./repository";
import { LoginDTO } from "./schemas/login.schema";
import { RefreshDTO } from "./schemas/refresh.schema";
import { RegisterDTO } from "./schemas/register.schema";

export class AuthService {

  constructor(
    private readonly repository: AuthRepository,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
  ) {}

  public async register(dto: RegisterDTO) {
    const exists = await this.repository.findUserByEmail(dto.email);

    if (exists) {
      throw new ConflictException("El correo electronico se encuentra en uso");
    }

    const passwordHash = await this.passwordService.hash(dto.password);

    const user = await this.repository.createUser({
      name: dto.name,
      email: dto.email,
      password: passwordHash,
    });

    return this.issueTokens(user.id, user.email);
  }

  public async login(dto: LoginDTO) {
    const user = await this.repository.findUserByEmail(dto.email);
    const valid = user && await this.passwordService.compare(dto.password, user.password);

    if (!valid) {
      throw new UnauthorizedException("Credenciales inválidas");
    }

    return this.issueTokens(user.id, user.email);
  }

  public async refresh(dto: RefreshDTO) {
    let payload;

    try {
      payload = this.jwtService.verifyRefreshToken(dto.refreshToken);
    } catch {
      throw new UnauthorizedException("Refresh token inválido o expirado");
    }

    const tokenHash = this.hashToken(dto.refreshToken);
    const stored = await this.repository.findRefreshTokenByHash(tokenHash);

    if (!stored) {
      throw new UnauthorizedException("Refresh token inválido");
    }

    // Detección de reuso: un refresh token revocado siendo usado de nuevo
    // implica que pudo ser robado; se revoca toda la familia del usuario.
    if (stored.revokedAt) {
      await this.repository.revokeAllUserTokens(stored.userId);
      throw new UnauthorizedException("Refresh token inválido");
    }

    if (stored.expiresAt < new Date()) {
      await this.repository.revokeRefreshToken(stored.id);
      throw new UnauthorizedException("Refresh token expirado");
    }

    const user = await this.repository.findUserById(stored.userId);

    if (!user) {
      throw new UnauthorizedException("Usuario no encontrado");
    }

    // Rotación: el refresh token usado queda revocado y se emite un par nuevo.
    await this.repository.revokeRefreshToken(stored.id);

    return this.issueTokens(user.id, user.email);
  }

  public async logout(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);
    const stored = await this.repository.findRefreshTokenByHash(tokenHash);

    if (stored && !stored.revokedAt) {
      await this.repository.revokeRefreshToken(stored.id);
    }
  }

  private async issueTokens(userId: number, email: string) {
    const accessToken = this.jwtService.signAccessToken({ sub: String(userId), email });
    const refreshToken = this.jwtService.signRefreshToken({ sub: String(userId), email });

    const expiresAt = addDuration(new Date(), env.JWT_REFRESH_TTL);

    await this.repository.createRefreshToken(userId, this.hashToken(refreshToken), expiresAt);

    return { accessToken, refreshToken };
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}