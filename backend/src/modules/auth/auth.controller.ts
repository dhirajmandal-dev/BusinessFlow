import { Request, Response } from "express";
import { registerUser } from "./auth.service.js";
import { success } from "zod";

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;
        const newUser = await registerUser(name, email, password)
        return res.status(201).json({
            success: true,
            message: "User register successfully",
            data: newUser
        })
    } catch (error) {
        if (error instanceof Error &&
            error.message === "Email already registered"
        ) {
            return res.status(409).json({
                success: false,
                message: error.message
            })
        }

        return res.status(500).json({
            success:false,
            message:"Internal server error"
        })
    }
}