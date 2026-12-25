import { Router } from "express";
import authRouter from "../modules/auth/auth.routes.js"
import roleRouter from "../modules/role/role.router.js"
import permissionRouter from "../modules/permission/permission.router.js";
import userRouter from "../modules/user/user.router.js";

const router = Router()

router.use("/auth", authRouter)
router.use("/roles", roleRouter)
router.use("/permissions", permissionRouter);
router.use("/users", userRouter);


export default router 