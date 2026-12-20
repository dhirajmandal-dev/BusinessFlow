import { Router } from "express";
import { getProfile, login, refresh, register } from "./auth.controller.js";
import { loginSchema, refreshSchema, registerSchema } from "./auth.validation.js";
import { validate } from "../../shared/middleware/validate.js";
import { authentication } from "../../shared/middleware/auth.middleware.js";

const router = Router()

router.post("/register", validate(registerSchema), register)
router.post("/login", validate(loginSchema), login)
router.get("/profile", authentication, getProfile);

router.post(
  "/refresh",
  validate(refreshSchema),
  refresh
);
export default router 