import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/app-error.js";

type ValidationSource = "body" | "params";

export const validate = (
    schema: ZodType,
    source: ValidationSource = "body"
) => {
    return (req: Request, res: Response, next: NextFunction) => {

        const data = source === "body"
            ? req.body
            : req.params;

        const result = schema.safeParse(data);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message
            }));

            return next(
                new AppError(400, "Validation failed", errors)
            );
        }

        if (source === "body") {
            req.body = result.data;
        }

        next();
    };
};


/**
 * Understand the flow
1. validate(schema) receives a Zod schema.
2. safeParse(req.body) validates incoming data.
3. If invalid, return HTTP 400.
4. If valid, replace req.body with validated data.
5. next() passes control to the next middleware or controller.
*/
