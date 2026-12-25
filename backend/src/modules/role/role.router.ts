import { Router } from "express";

import {
    assignPermissionsController,
    createRoleController,
    deleteRoleController,
    getAllRolesController,
    getRoleByIdController,
    updateRoleController
} from "./role.controller.js";

import { validate } from "../../shared/middleware/validate.js";

import {
    createRoleSchema,
    updateRoleSchema,
    roleIdSchema,
    assignPermissionsSchema
} from "./role.validation.js";

import { authentication } from "../../shared/middleware/auth.middleware.js";

const roleRouter = Router();

roleRouter.post(
    "/",
    authentication,
    validate(createRoleSchema),
    createRoleController
);

roleRouter.get(
    "/",
    authentication,
    getAllRolesController
);

roleRouter.get(
    "/:id",
    authentication,
    validate(roleIdSchema, "params"),
    getRoleByIdController
);

roleRouter.patch(
    "/:id",
    authentication,
    validate(roleIdSchema, "params"),
    validate(updateRoleSchema),
    updateRoleController
);

roleRouter.delete(
    "/:id",
    authentication,
    validate(roleIdSchema, "params"),
    deleteRoleController
);

roleRouter.put(
    "/:id/permissions",
    authentication,
    validate(roleIdSchema, "params"),
    validate(assignPermissionsSchema),
    assignPermissionsController
);

export default roleRouter;