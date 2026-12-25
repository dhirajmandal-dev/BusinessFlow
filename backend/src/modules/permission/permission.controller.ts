import type { Request, Response, NextFunction } from "express";
import { getAllPermissions } from "./permission.service.js";
import { sendSuccessResponse } from "../../shared/utils/response.js";

export const getAllPermissionsController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const permissions = await getAllPermissions();

        return sendSuccessResponse(
            res,
            "Permissions fetched successfully",
            permissions
        );
    } catch (error) {
        next(error);
    }
};