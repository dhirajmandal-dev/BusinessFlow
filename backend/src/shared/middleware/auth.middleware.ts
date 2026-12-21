import type { Response, Request, NextFunction } from "express";
import { verifyAccessToken } from "../utils/token.js";
import { AppError } from "../utils/app-error.js";

export const authentication = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError(401, "Access token is required")

        }
        const token = authHeader.split(" ")[1]
        if (!token) {
            throw new AppError(401, "Invalid authorization header")
        }

        const user = await verifyAccessToken(token)
        res.locals.user = user
        console.log("Stored user:", res.locals.user);
        next()

    } catch (error) {
        next(error)
    }
}