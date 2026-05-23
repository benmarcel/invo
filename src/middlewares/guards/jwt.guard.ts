import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const jwtGuard = (req: Request, res: Response, next: NextFunction) => {
  // get token from Authorization header or cookie
  const authHeader = req.headers.authorization;
  const token = (authHeader && authHeader.split(" ")[1]) || req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const secret = process.env.JWT_SECRET!;

    const decoded = jwt.verify(token, secret) as {
      userId: string;
      institutionId: string;
      userRole: "student" | "admin" | "lecturer";
    };
    req.userId = decoded.userId;
    req.institutionId = decoded.institutionId;
    req.userRole = decoded.userRole;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
