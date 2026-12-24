import { Router } from "express";
import authRouter from "../modules/auth/auth.routes.js"
import roleRouter from "../modules/role/role.router.js"

const router  = Router()

router.use("/auth",authRouter)
router.use("/roles",roleRouter)


export default router 