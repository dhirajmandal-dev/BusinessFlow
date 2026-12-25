import type { Response } from "express";
import { AppError } from "./app-error.js";
import type { AuthUser } from "../../types/express.js";

export const getAuthUser = (res: Response): AuthUser => {
  const user = res.locals.user;

  if (!user) {
    throw new AppError(401, "Unauthorized: User context missing");
  }

  return user;
};
