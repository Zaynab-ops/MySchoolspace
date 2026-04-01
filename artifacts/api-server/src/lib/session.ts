import { Request, Response, NextFunction } from "express";

export const SESSION_ADMIN_KEY = "adminId";
export const SESSION_SCHOOL_KEY = "schoolId";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as Record<string, unknown>;
  if (!session[SESSION_ADMIN_KEY] || !session[SESSION_SCHOOL_KEY]) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  next();
}

export function getSessionSchoolId(req: Request): number {
  const session = req.session as Record<string, unknown>;
  return session[SESSION_SCHOOL_KEY] as number;
}

export function getSessionAdminId(req: Request): number {
  const session = req.session as Record<string, unknown>;
  return session[SESSION_ADMIN_KEY] as number;
}
