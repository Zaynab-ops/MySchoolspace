import { Request, Response, NextFunction } from "express";

export const SESSION_ADMIN_KEY = "adminId";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as Record<string, unknown>;
  if (!session[SESSION_ADMIN_KEY]) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  next();
}
