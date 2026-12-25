import { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../../shared/database/prisma.js"
import { AppError } from "../../shared/utils/app-error.js"
import { countUsersByRole } from "../auth/auth.service.js";
import { normalizeRoleName } from "./role.utils.js";

export const createRole = async (
    name: string,
    description: string,
    permissionIds?: string[]
) => {
    try {
        const normalizedName = normalizeRoleName(name);

        const nameExist = await prisma.role.findUnique({
            where: { name: normalizedName }
        });

        if (nameExist) {
            throw new AppError(409, "Role name already exists")
        }

        const role = await prisma.$transaction(async (tx) => {

            // Verify that all supplied permissions exist.
            if (permissionIds && permissionIds.length > 0) {
                const permissionsCount = await tx.permission.count({
                    where: {
                        id: { in: permissionIds }
                    }
                });

                if (permissionsCount !== permissionIds.length) {
                    throw new AppError(
                        404,
                        "One or more permissions were not found"
                    );
                }
            }

            // Create role and assign permissions.
            return tx.role.create({
                data: {
                    name: normalizedName,
                    description,
                    rolePermissions: {
                        create: (permissionIds ?? []).map((permissionId) => ({
                            permission: {
                                connect: { id: permissionId }
                            }
                        }))
                    }
                },
                select: {
                    id: true,
                    name: true,
                    description: true,
                    rolePermissions: {
                        select: {
                            permission: {
                                select: {
                                    id: true,
                                    key: true,
                                    name: true
                                }
                            }
                        }
                    }
                }
            });
        });

        return role;

    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new AppError(409, "Role name already exists");
        }

        throw error;
    }
};

export const getAllRoles = async () => {
    const roles = await prisma.role.findMany({
        select: {
            id: true,
            name: true,
            description: true,
            rolePermissions: {
                select: {
                    permission: {
                        select: {
                            id: true,
                            key: true,
                            name: true
                        }
                    }
                }
            },
            createdAt: true,
            updatedAt: true,
        },
        orderBy: {
            createdAt: "desc"
        }
    })

    return roles
}

export const getRoleById = async (id: string) => {
    const role = await prisma.role.findUnique({
        where: {
            id
        },
        select: {
            id: true,
            name: true,
            description: true,
            rolePermissions: {
                select: {
                    permission: {
                        select: {
                            id: true,
                            key: true,
                            name: true
                        }
                    }
                }
            },
            createdAt: true,
            updatedAt: true,
        }
    })

    if (!role) {
        throw new AppError(404, "Role not found")
    }

    return role
}

export const updateRole = async (
    id: string,
    data: { name?: string; description?: string }
) => {
    const role = await prisma.role.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
        }
    })

    if (!role) {
        throw new AppError(404, "Role not found")
    }

    // Protect system roles
    if (role.name === "USER" || role.name === "ADMIN") {
        throw new AppError(403, "This roles cannot be updated")
    }

    try {
        const normalizedName = data.name !== undefined
            ? normalizeRoleName(data.name)
            : undefined;

        const updatedRole = await prisma.role.update({
            where: { id },
            data: {
                ...(normalizedName !== undefined && { name: normalizedName }),
                ...(data.description !== undefined && {
                    description: data.description
                })
            },
            select: {
                id: true,
                name: true,
                description: true,
                createdAt: true,
                updatedAt: true,
            }
        })

        return updatedRole

    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new AppError(409, "Role name already exists")
        }

        throw error
    }
}

export const deleteRole = async (id: string) => {
    const role = await prisma.role.findUnique({
        where: {
            id
        },
        select: {
            id: true,
            name: true,
        }
    })

    if (!role) {
        throw new AppError(404, "Role not found")
    }

    // Protect system roles
    if (role.name === "USER" || role.name === "ADMIN") {
        throw new AppError(403, "This roles cannot be deleted")
    }

    // Check whether users are assigned to this role
    const roleUsedCount = await countUsersByRole(id)

    if (roleUsedCount > 0) {
        throw new AppError(409, "This role is currently assigned to users")
    }

    try {
        const roleDelete = await prisma.role.delete({ where: { id } })
        return roleDelete

    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError
            && error.code === "P2003") {
            throw new AppError(
                409,
                "This role cannot be deleted because users are assigned to it"
            )
        }
    }
}

export const assignPermissionsToRole = async (
    roleId: string,
    permissionIds: string[]
) => {

    const role = await prisma.role.findUnique({
        where: { id: roleId }
    });

    if (!role) {
        throw new AppError(404, "Role not found");
    }

    const permissions = await prisma.permission.findMany({
        where: {
            id: {
                in: permissionIds
            }
        },
        select: {
            id: true
        }
    });

    if (permissions.length !== permissionIds.length) {
        throw new AppError(404, "One or more permissions were not found");
    }

    const updatedRole = await prisma.$transaction(async (tx) => {

        await tx.rolePermission.deleteMany({
            where: { roleId }
        });

        await tx.rolePermission.createMany({
            data: permissionIds.map((permissionId) => ({
                roleId,
                permissionId
            }))
        });

        return tx.role.findUnique({
            where: { id: roleId },
            include: {
                rolePermissions: {
                    include: {
                        permission: {
                            select: {
                                id: true,
                                key: true,
                                name: true,
                                description: true
                            }
                        }
                    }
                }
            }
        });
    });

    return updatedRole;
};