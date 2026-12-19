import { Request, Response } from "express";
import { registerUser } from "./auth.service.js";
import { sendCreatedResponse, sendConflictResponse, sendInternalErrorResponse } from "../../shared/utils/response.js";

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;
        const newUser = await registerUser(name, email, password)
        return sendCreatedResponse(
            res,
            "User registered successfully",
            newUser
        )
    } catch (error) {
        if (error instanceof Error &&
            error.message === "Email already registered"
        ) {
            return sendConflictResponse(res, error.message)
        }

        return sendInternalErrorResponse(
            res,
            "Internal server error"
        )
    }
}