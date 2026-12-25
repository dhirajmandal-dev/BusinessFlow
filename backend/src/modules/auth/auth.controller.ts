import { Request, Response, NextFunction } from "express";
import { loginUser, logoutUser, refreshUserToken, registerUser } from "./auth.service.js";
import { sendCreatedResponse, sendSuccessResponse } from "../../shared/utils/response.js";
import { getAuthUser } from "../../shared/utils/get-auth-user.js";

export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, email, password } = req.body;
        const newUser = await registerUser(name, email, password)
        return sendCreatedResponse(
            res,
            "User registered successfully",
            newUser
        )
    } catch (error) {
        next(error)
    }
}

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body
        const user = await loginUser(email, password)
        return sendSuccessResponse(
            res,
            "Login successful",
            user
        )

    } catch (error) {
        next(error)
    }
}

export const getProfile = async (
    req: Request,
    res: Response
) => {
    const user = getAuthUser(res);
    return sendSuccessResponse(res, "Profile fetched successfully", user)
}

export const refresh = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await refreshUserToken(req.body.refreshToken);

        return sendSuccessResponse(
            res,
            "Token refreshed successfully",
            result,
        );

    } catch (error) {
        next(error)
    }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await logoutUser(req.body.refreshToken);

        return sendSuccessResponse(
            res,
            "Logged out successfully",
            null,
        );
    } catch (error) {
        next(error)
    }
}