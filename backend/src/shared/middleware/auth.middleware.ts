import type{ Response, Request, NextFunction } from "express";
import { verifyAccessToken } from "../utils/token.js";
import { sendUnauthorizedResponse } from "../utils/response.js";

export const authentication = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendUnauthorizedResponse(res, "Access token is required")

        }
        const token = authHeader.split(" ")[1]
        if (!token) {
            return sendUnauthorizedResponse(res, "Invalid authorization header")
        }

        const user = await verifyAccessToken(token)
        res.locals.user = user
        next()

    } catch (error) {
        if (error instanceof Error &&
            error.message.includes("is not configured")) {
            return next(error);
        }

        return sendUnauthorizedResponse(
            res,
            "Invalid or expired access token",
        );
    }
}