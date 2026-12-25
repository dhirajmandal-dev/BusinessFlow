
import { Router } from "express";

import {
    // Profile controllers
    getMyProfileController,
    updateMyProfileController,
    changeMyPasswordController,

    // Admin controllers
    createUserController,
    getAllUsersController,
    getUserByIdController,
    updateUserController,
    updateUserRoleController,
    deleteUserController
} from "./user.controller.js";

import { authentication } from "../../shared/middleware/auth.middleware.js";
import { authorize } from "../../shared/middleware/authorization.middleware.js";
import { validate } from "../../shared/middleware/validate.js";

import {
    updateProfileSchema,
    changePasswordSchema,
    createUserSchema,
    updateUserSchema,
    updateUserRoleSchema,
    userIdSchema
} from "./user.validation.js";

const userRouter = Router();

// ========================================
// USER PROFILE ROUTES
// ========================================

// Get own profile
userRouter.get(
    "/me",
    authentication,
    getMyProfileController
);

// Update own profile
userRouter.patch(
    "/me",
    authentication,
    validate(updateProfileSchema),
    updateMyProfileController
);

// Change own password
userRouter.patch(
    "/me/password",
    authentication,
    validate(changePasswordSchema),
    changeMyPasswordController
);


// ========================================
// ADMIN USER MANAGEMENT ROUTES
// ========================================

// Create user
userRouter.post(
    "/",
    authentication,
    authorize("user:create"),
    validate(createUserSchema),
    createUserController
);

// Get all users
userRouter.get(
    "/",
    authentication,
    authorize("user:read"),
    getAllUsersController
);

// Get user by ID
userRouter.get(
    "/:id",
    authentication,
    authorize("user:read"),
    validate(userIdSchema, "params"),
    getUserByIdController
);

// Update user details
userRouter.patch(
    "/:id",
    authentication,
    authorize("user:update"),
    validate(userIdSchema, "params"),
    validate(updateUserSchema),
    updateUserController
);

// Update user role
userRouter.patch(
    "/:id/role",
    authentication,
    authorize("user:update"),
    validate(userIdSchema, "params"),
    validate(updateUserRoleSchema),
    updateUserRoleController
);

// Delete user
userRouter.delete(
    "/:id",
    authentication,
    authorize("user:delete"),
    validate(userIdSchema, "params"),
    deleteUserController
);

export default userRouter;
