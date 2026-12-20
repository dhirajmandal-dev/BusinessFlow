import { z } from "zod"

export const registerSchema = z.object({
    name: z
        .string()
        .min(2, "Name must contain at least 2 characters")
        .max(50, "Name cannot exceed 50 characters"),
    email: z
        .email("Please provide a valid email address"),
    password: z
        .string()
        .min(8, "Password must contain at least 8 characters"),
})

export const loginSchema = z.object({
    email: z
        .email("Please provide a valid email address"),
    password: z
        .string()
        .min(8, "Password must contain at least 8 characters"),
})

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});