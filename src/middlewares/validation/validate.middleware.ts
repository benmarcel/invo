import type { Request, Response, NextFunction } from "express";
import { z, ZodError } from "zod";

export const validateDto = (schema: z.ZodType<any>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Parse and validate the incoming data
      // use parseAsync in case you need async database checks in schemas later
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      // Replace req references with strictly validated data
      req.body = parsed.body;
      req.query = parsed.query;
      req.params = parsed.params;

      next();
    } catch (error: unknown) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          message: "Validation failed",
          errors: error.issues.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        });
      }
      return res
        .status(500)
        .json({ message: "Internal server validation error" });
    }
  };
};
