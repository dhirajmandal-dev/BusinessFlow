import { Router } from "express";
import { createRoleController, deleteRoleController, getAllRolesController, getRoleByIdController, updateRoleController } from "./role.controller.js";
import { validate } from "../../shared/middleware/validate.js";
import { createRoleSchema, updateRoleSchema } from "./role.validation.js";
import { authentication } from "../../shared/middleware/auth.middleware.js";

const router = Router()

router.post("/",authentication,validate(createRoleSchema),createRoleController)
router.get("/",authentication,getAllRolesController)
router.get("/:id",authentication,getRoleByIdController)
router.patch("/:id",authentication,validate(updateRoleSchema),updateRoleController)
router.delete("/:id",authentication,deleteRoleController)



export default router