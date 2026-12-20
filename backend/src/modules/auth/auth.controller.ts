import { Request, Response } from "express";
import { loginUser, logoutUser, refreshUserToken, registerUser } from "./auth.service.js";
import { sendCreatedResponse, sendConflictResponse, sendInternalErrorResponse, sendUnauthorizedResponse, sendSuccessResponse } from "../../shared/utils/response.js";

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

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body
        const user = await loginUser(email, password)
        return sendSuccessResponse(
            res,
            "Login successful",
            user
        )

    } catch (error) {
        if (error instanceof Error &&
            error.message === "Invalid email or password") {
            return sendUnauthorizedResponse(res, error.message)
        }
        return sendInternalErrorResponse(
            res,
            "Internal server error")
    }
}

export const getProfile = async (
    req: Request,
    res: Response
) => {
    const user = res.locals.user

    return sendSuccessResponse(res, "Profile fetched successfully", user)
}

export const refresh = async (
    req: Request,
    res: Response
) => {
    try {
        const result = await refreshUserToken(req.body.refreshToken);

        return sendSuccessResponse(
            res,
            "Token refreshed successfully",
            result,
        );

    } catch (error) {
        if (error instanceof Error) {
            return sendUnauthorizedResponse(
                res,
                error.message
            );
        }

        return sendInternalErrorResponse(
            res,
            "Something went wrong"
        );
    }
};

export const logout = async (req: Request, res: Response) => {
    try {
        await logoutUser(req.body.refreshToken);

        return sendSuccessResponse(
            res,
            "Logged out successfully",
            null,
        );
    } catch (error) {
        if (error instanceof Error) {
            return sendUnauthorizedResponse(
                res,
                error.message
            );
        }

        return sendInternalErrorResponse(
            res,
            "Something went wrong"
        );
    }
}