import { RequestHandler } from "express";
import { verifyToken } from "../lib/auth";

export interface AuthRequest extends Express.Request {
  userId?: string;
  email?: string;
  role?: string;
}

export const authMiddleware: RequestHandler = (req: AuthRequest, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: "Invalid token" });
  }

  req.userId = decoded.userId;
  req.email = decoded.email;
  req.role = decoded.role;

  next();
};

export const adminMiddleware: RequestHandler = (
  req: AuthRequest,
  res,
  next,
) => {
  if (req.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin access required" });
  }
  next();
};
