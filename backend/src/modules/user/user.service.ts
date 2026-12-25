import { prisma } from "../../shared/database/prisma.js";
import { hashPassword, verifyPassword } from "../../shared/utils/password.js";
import { AppError } from "../../shared/utils/app-error.js";
import { Prisma } from "../../../generated/prisma/client.js";


export const getMyProfile = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: {
                select: {
                    name: true
                }
            },
            createdAt: true,
            updatedAt: true
        }
    });

    if (!user) {
        throw new AppError(404, "User not found");
    }

    return {
        ...user,
        role: user.role.name
    };
};

export const updateMyProfile = async (
    userId: string,
    data: {
        name?: string;
        phone?: string | null;
    }
) => {
    try {
        const user = await prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: {
                    select: {
                        name: true
                    }
                },
                updatedAt: true
            }
        });

        return {
            ...user,
            role: user.role.name
        };

    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            throw new AppError(404, "User not found");
        }

        throw error;
    }
};

export const changeMyPassword = async (
    userId: string,
    currentPassword: string,
    newPassword: string
) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            password: true
        }
    });

    if (!user) {
        throw new AppError(404, "User not found");
    }

    const isPasswordValid = await verifyPassword(
        user.password,
        currentPassword
    );

    if (!isPasswordValid) {
        throw new AppError(400, "Current password is incorrect");
    }

    const hashedPassword = await hashPassword(newPassword);

    await prisma.user.update({
        where: { id: userId },
        data: {
            password: hashedPassword
        }
    });

    return { message: "Password changed successfully" };
};


// 1. Admin creates a user
export const createUser = async (
    name: string,
    email: string,
    password: string,
    roleId: string
) => {
    try {
        const hashedPassword = await hashPassword(password);

        return await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: {
                    connect: { id: roleId }
                }
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: {
                    select: { name: true }
                },
                createdAt: true
            }
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new AppError(409, "Email already registered");
        }

        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            throw new AppError(404, "Role not found");
        }

        throw error;
    }
};

// 2. Admin gets all users
export const getAllUsers = async () => {
    return await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: {
                select: { name: true }
            },
            createdAt: true,
            updatedAt: true
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

// 3. Admin gets a user by ID
export const getUserById = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: {
                select: { name: true }
            },
            createdAt: true,
            updatedAt: true
        }
    });

    if (!user) {
        throw new AppError(404, "User not found");
    }

    return user;
};

// 4. Admin updates user details
export const updateUser = async (
    userId: string,
    data: {
        name?: string;
        email?: string;
        phone?: string | null;
    }
) => {
    try {
        return await prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: {
                    select: { name: true }
                },
                updatedAt: true
            }
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            throw new AppError(404, "User not found");
        }

        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new AppError(409, "Email already registered");
        }

        throw error;
    }
};

// 5. Admin changes a user's role
export const updateUserRole = async (
    userId: string,
    roleId: string
) => {
    const role = await prisma.role.findUnique({
        where: { id: roleId },
        select: { id: true }
    });

    if (!role) {
        throw new AppError(404, "Role not found");
    }

    try {
        return await prisma.user.update({
            where: { id: userId },
            data: {
                role: {
                    connect: { id: roleId }
                }
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: {
                    select: { name: true }
                },
                updatedAt: true
            }
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            throw new AppError(404, "User not found");
        }

        throw error;
    }
};

// 6. Admin deletes a user
export const deleteUser = async (userId: string) => {
    try {
        await prisma.user.delete({
            where: { id: userId }
        });

        return { message: "User deleted successfully" };
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            throw new AppError(404, "User not found");
        }

        throw error;
    }
};

export const countUsersByRole = async (roleId: string) => {
    return prisma.user.count({
        where: {
            roleId
        }
    })
}
