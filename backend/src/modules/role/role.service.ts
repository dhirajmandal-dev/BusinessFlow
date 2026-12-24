import { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../../shared/database/prisma.js"
import { AppError } from "../../shared/utils/app-error.js"
import { countUsersByRole } from "../auth/auth.service.js";

export const createRole = async (name: string, description: string) => {
    try {
        const nameExist = await prisma.role.findUnique({
            where: { name }
        })

        if (nameExist) {
            throw new AppError(409, "Role name already exists")
        }

        const role = await prisma.role.create({
            data: {
                name,
                description
            },
            select: {
                id: true,
                name: true,
                description: true
            }
        })

        return role
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002"
        ) {
            throw new AppError(409, "Role name already exists")
        }

        throw error
    }

}

export const getAllRoles = async () => {
    const roles = await prisma.role.findMany({
        select: {
            id: true,
            name: true,
            description: true,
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
        const updatedRole = await prisma.role.update({
            where: { id },
            data: {
                ...(data.name !== undefined && { name: data.name }),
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