import type { Request, RequestHandler } from "express";
import { verifyToken, type TokenPayload } from "../lib/jwt";
import { ForbiddenError, UnauthorizedError } from "../errors/AppError";

// Tell TypeScript that authenticated requests carry the token payload
declare module "express-serve-static-core" {
  interface Request {
    user?: TokenPayload;
  }
}

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next(new UnauthorizedError());

  try {
    req.user = verifyToken(header.slice("Bearer ".length));
    next();
  } catch {
    next(new UnauthorizedError("Invalid or expired token"));
  }
};

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== "ADMIN") return next(new ForbiddenError("Admin access required"));
  next();
};

/** Returns the logged-in user, for controllers behind `authenticate`. */
export function currentUser(req: Request): TokenPayload {
  if (!req.user) throw new UnauthorizedError();
  return req.user;
}