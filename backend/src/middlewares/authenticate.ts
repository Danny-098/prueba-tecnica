import { NextFunction, Request, Response } from "express";

import { container } from "../bootstrap/container";
import { PrismaService } from "../config/database/prisma.service";
import { UnauthorizedException } from "../exceptions/unauthorized-exception";
import { JwtService } from "../modules/auth/services/jwt.service";
import { AuthenticatedRequest } from "../types/auth";

const jwtService = container.resolve(JwtService);
const prisma = container.resolve(PrismaService);

export async function authenticate(
  request: Request,
  _response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const header = request.headers.authorization;

    if (!header?.startsWith("Bearer ")) {
      throw new UnauthorizedException("Token no proporcionado");
    }

    const token = header.slice("Bearer ".length);
    const payload = jwtService.verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: Number(payload.sub) },
      omit: { password: true },
    });

    if (!user) {
      throw new UnauthorizedException("Usuario no encontrado");
    }

    (request as AuthenticatedRequest).user = user;

    next();
  } catch (error) {
    if (error instanceof UnauthorizedException) {
      next(error);
      return;
    }

    next(new UnauthorizedException("Token inválido o expirado"));
  }
}