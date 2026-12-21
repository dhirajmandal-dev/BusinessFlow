import { Request, Response, NextFunction } from "express";
import { sendErrorResponse } from "../utils/response.js";
import { AppError } from "../utils/app-error.js";

export const error = (err: unknown, req: Request, res: Response, next: NextFunction) => {
    console.error(err);

    if (err instanceof AppError) {
       return sendErrorResponse(res, err.statusCode, err.message,err.errors);
    }else{
        return sendErrorResponse(res,500,"Something went wrong")
    }


}