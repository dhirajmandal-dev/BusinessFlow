import { Router } from "express";
import { getAllPermissionsController } from "./permission.controller.js";

const permissionRouter = Router();

permissionRouter.get("/", getAllPermissionsController);

export default permissionRouter;