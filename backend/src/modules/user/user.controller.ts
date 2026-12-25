
import type { Request, Response, NextFunction } from "express";

import {
    getMyProfile,
    updateMyProfile,
    changeMyPassword,

    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateUserRole,
    deleteUser
} from "./user.service.js";

import { getAuthUser } from "../../shared/utils/get-auth-user.js";
import { sendCreatedResponse, sendSuccessResponse } from "../../shared/utils/response.js";

export const getMyProfileController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { userId } = getAuthUser(res);

        const result = await getMyProfile(userId);

        return sendSuccessResponse(
            res,
            "Profile fetched successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};

export const updateMyProfileController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { userId } = getAuthUser(res);

        const result = await updateMyProfile(userId, req.body);

        return sendSuccessResponse(
            res,
            "Profile updated successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};

export const changeMyPasswordController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { userId } = getAuthUser(res);

        const { currentPassword, newPassword } = req.body;

        const result = await changeMyPassword(
            userId,
            currentPassword,
            newPassword
        );

        return sendSuccessResponse(
            res,
            "Password changed successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};


// 1. Create user
export const createUserController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, email, password, roleId } = req.body;

        const result = await createUser(name, email, password, roleId);

        return sendCreatedResponse(
            res,
            "User created successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};

// 2. Get all users
export const getAllUsersController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await getAllUsers();

        return sendSuccessResponse(
            res,
            "Users fetched successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};

// 3. Get user by ID
export const getUserByIdController = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;

        const result = await getUserById(id);

        return sendSuccessResponse(
            res,
            "User fetched successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};

// 4. Update user details
export const updateUserController = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;

        const result = await updateUser(id, req.body);

        return sendSuccessResponse(
            res,
            "User updated successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};

// 5. Update user's role
export const updateUserRoleController = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const { roleId } = req.body;

        const result = await updateUserRole(id, roleId);

        return sendSuccessResponse(
            res,
            "User role updated successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};

// 6. Delete user
export const deleteUserController = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;

        const result = await deleteUser(id);

        return sendSuccessResponse(
            res,
            "User deleted successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};

