import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import { sendBadRequestResponse } from "../utils/response.js";

export const validate = (schema: ZodType) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body)
        if (!result.success) {
            return sendBadRequestResponse(
                res,
                "Validation failed",
                result.error.issues
            )
        }

        req.body = result.data
        next()
    }
}



/**
 * Understand the flow
1. validate(schema) receives a Zod schema.
2. safeParse(req.body) validates incoming data.
3. If invalid, return HTTP 400.
4. If valid, replace req.body with validated data.
5. next() passes control to the next middleware or controller.
*/
