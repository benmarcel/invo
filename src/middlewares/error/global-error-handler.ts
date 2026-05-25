import { AppError } from "./app.error";
import type { Request, Response, NextFunction } from "express";

export const globalErrorHandler = (
    err: AppError,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const statusCode = err.statusCode || 500;
    const isOperational = err.isOperational || false;

    if (isOperational) {
        res.status(statusCode).json({
            status: "error",
            message: err.message,
        });
    } else {
        console.error("Unexpected error:", err);
        res.status(500).json({
            status: "error",
            message: "Something went wrong, Server Error!",
        });
    }
};
