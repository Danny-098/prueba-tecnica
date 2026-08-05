import { randomUUID } from "node:crypto";

import jwt, { SignOptions } from "jsonwebtoken";

import { env } from "../../../config/env";

export interface JwtPayload {
  sub: string;
  email: string;
}

type ExpiresIn = SignOptions["expiresIn"];

export class JwtService {

  private readonly secret: string;
  private readonly accessTtl: ExpiresIn;
  private readonly refreshTtl: ExpiresIn;

  constructor() {
    const secret = env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not defined. Check your .env file.");
    }

    this.secret = secret;
    this.accessTtl = env.JWT_ACCESS_TTL as ExpiresIn;
    this.refreshTtl = env.JWT_REFRESH_TTL as ExpiresIn;
  }

  public signAccessToken(payload: JwtPayload): string {
    return this.sign(payload, this.accessTtl);
  }

  public signRefreshToken(payload: JwtPayload): string {
    return this.sign(payload, this.refreshTtl);
  }

  public verifyAccessToken(token: string): JwtPayload {
    return this.verify(token);
  }

  public verifyRefreshToken(token: string): JwtPayload {
    return this.verify(token);
  }

  private sign(payload: JwtPayload, expiresIn: ExpiresIn): string {
    // jti garantiza tokens únicos aunque se firmen en el mismo segundo
    return jwt.sign({ ...payload, jti: randomUUID() }, this.secret, { expiresIn, algorithm: "HS256" });
  }

  private verify(token: string): JwtPayload {
    return jwt.verify(token, this.secret, { algorithms: ["HS256"] }) as JwtPayload;
  }
}