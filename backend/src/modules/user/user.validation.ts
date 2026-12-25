
import { z } from "zod";

// Update own profile
export const updateProfileSchema = z.object({
    name: z
        .string()
        .min(2, "Name must contain at least 2 characters")
        .max(50, "Name cannot exceed 50 characters")
        .optional(),

    phone: z
        .string()
        .min(10, "Phone number must contain at least 10 characters")
        .max(15, "Phone number cannot exceed 15 characters")
        .nullable()
        .optional()
});

// Change own password
export const changePasswordSchema = z.object({
    currentPassword: z
        .string()
        .min(1, "Current password is required"),

    newPassword: z
        .string()
        .min(8, "New password must contain at least 8 characters")
});


// Admin creates a user
export const createUserSchema = z.object({
    name: z.string().min(2,"").max(50,"Name cannot exceed 50 characters"),
    email: z.email("Please provide a valid email address"),
    password: z.string().min(8,"Password must contain at least 8 characters"),
    roleId: z.uuid("Invalid permission ID")
});

// Admin updates user details
export const updateUserSchema = z.object({
    name: z.string().min(2,"").max(50,"Name cannot exceed 50 characters").optional(),
    email: z.email("Please provide a valid email address").optional(),
    phone: z.string().min(8,"Password must contain at least 8 characters").nullable().optional()
});

// Admin changes user's role
export const updateUserRoleSchema = z.object({
    roleId: z.uuid("Invalid permission ID")
});

// Validate user ID
export const userIdSchema = z.object({
    id: z.uuid("Invalid permission ID")
});
