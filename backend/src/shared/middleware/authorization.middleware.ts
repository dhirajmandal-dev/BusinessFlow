import type { Request, Response, NextFunction } from "express";
import { prisma } from "../database/prisma.js";
import { AppError } from "../utils/app-error.js";
import { getAuthUser } from "../utils/get-auth-user.js";

export const authorize = (...requiredPermissions: string[]) => {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const { userId } = getAuthUser(res)

            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: {
                    role: {
                        select: {
                            rolePermissions: {
                                select: {
                                    permission: {
                                        select: {
                                            key: true
                                        }
                                    }
                                }
                            }

                        }
                    }
                }
            })


            if (!user) {
                throw new AppError(401, "User is no longer authenticated");
            }
            
            const hasPermission = requiredPermissions.some((requiredPermission) =>
                user.role.rolePermissions.some(
                    (item) =>
                        item.permission.key === requiredPermission
                ))

            if (!hasPermission) {
                throw new AppError(
                    403,
                    "You do not have permission to perform this action"
                )
            }
            next()

        } catch (error) {
            next(error)
        }
    }
}