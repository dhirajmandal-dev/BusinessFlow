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
import { authorize } from "../../shared/middleware/authorization.middleware.js";

const roleRouter = Router();

roleRouter.post(
    "/",
    authentication,
    authorize("role:create"),
    validate(createRoleSchema),
    createRoleController
);

roleRouter.get(
    "/",
    authentication,
    authorize("role:read"),
    getAllRolesController
);

roleRouter.get(
    "/:id",
    authentication,
    authorize("role:read"),
    validate(roleIdSchema, "params"),
    getRoleByIdController
);

roleRouter.patch(
    "/:id",
    authentication,
    authorize("role:update"),
    validate(roleIdSchema, "params"),
    validate(updateRoleSchema),
    updateRoleController
);

roleRouter.delete(
    "/:id",
    authentication,
    authorize("role:delete"),
    validate(roleIdSchema, "params"),
    deleteRoleController
);

roleRouter.put(
    "/:id/permissions",
    authentication,
    authorize("role:update"),
    validate(roleIdSchema, "params"),
    validate(assignPermissionsSchema),
    assignPermissionsController
);

export default roleRouter;