import type {Request, Response, NextFunction} from "express";

export const roleGuard = (allowedRoles: ("admin" | "student" | "lecturer")[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.userRole || !allowedRoles.includes(req.userRole)) {
            return res.status(403).json({ message: "Forbidden" });
        }
        next();
    };
};
