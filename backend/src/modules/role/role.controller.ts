import { Request, Response, NextFunction } from "express";
import { assignPermissionsToRole, createRole, deleteRole, getAllRoles, getRoleById, updateRole } from "./role.service.js";
import { sendCreatedResponse, sendSuccessResponse } from "../../shared/utils/response.js";
import { AppError } from "../../shared/utils/app-error.js";
import { assignPermissionsSchema } from "./role.validation.js";


export const createRoleController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, description, permissionIds } = req.body;
        const role = await createRole(name, description, permissionIds)
        return sendCreatedResponse(
            res,
            "Role created successfully",
            role
        )
    } catch (error) {
        next(error)
    }
}

export const getAllRolesController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const roles = await getAllRoles()
        return sendSuccessResponse(
            res,
            "Role fetched successfully",
            roles
        )
    } catch (error) {
        next(error)
    }
}

export const getRoleByIdController = async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params
        const role = await getRoleById(id)
        return sendSuccessResponse(
            res,
            "Role fetched successfully",
            role
        )
    } catch (error) {
        next(error)
    }
}

export const updateRoleController = async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params
        const { name, description } = req.body
        const role = await updateRole(id, { name, description })
        return sendSuccessResponse(
            res,
            "Role updated successfully",
            role
        )
    } catch (error) {
        next(error)
    }
}

export const deleteRoleController = async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params
        await deleteRole(id)
        return sendSuccessResponse(
            res,
            "Role deleted successfully",
            null
        )
    } catch (error) {
        next(error)
    }
}

export const assignPermissionsController = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const { permissionIds } = req.body;

        const updatedRole = await assignPermissionsToRole(
            id,
            permissionIds
        );

        return sendSuccessResponse(
            res,
            "Permissions assigned to role successfully",
            updatedRole
        );

    } catch (error) {
        next(error);
    }
};