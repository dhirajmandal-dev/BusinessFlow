import { z } from 'zod'

export const createRoleSchema = z.object({
    name: z
        .string()
        .trim()
        .min(4, "Name must contain at least 4 characters")
        .max(50, "Name cannot exceed 50 characters"),
    description: z
        .string()
        .trim()
        .min(4, "Description must contain at least 4 characters")
        .max(500, "Description cannot exceed 500 characters")
        .optional(),
    permissionIds: z
        .array(z.uuid("Invalid permission ID"))
        .max(100, "Cannot assign more than 100 permissions at once")
        .refine(
            (ids) => new Set(ids).size === ids.length,
            { message: "Duplicate permission IDs are not allowed" }
        )
        .optional()

})

export const updateRoleSchema = z.object({
    name: z
        .string()
        .trim()
        .min(4, "Name must contain at least 4 characters")
        .max(50, "Name cannot exceed 50 characters")
        .optional(),
    description: z
        .string()
        .trim()
        .min(4, "Description must contain at least 4 characters")
        .max(500, "Description cannot exceed 500 characters")
        .optional(),

}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field is required" }
)

export const roleIdSchema = z.object({
    id: z.uuid("Invalid role ID")
});

export const assignPermissionsSchema = z.object({
    permissionIds: z
        .array(
            z.uuid("Invalid permission ID")
        )
        .max(100, "Cannot assign more than 100 permissions at once")
        .refine(
            (ids) => new Set(ids).size === ids.length,
            { message: "Duplicate permission IDs are not allowed" }
        )
})