import type { Response } from "express";

// Types
export interface SuccessResponse<T> {
    success: true;
    message: string;
    data: T;
}

export interface ErrorResponse {
    success: false;
    message: string;
    errors: unknown | null;
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse

// learning notes
/**
- SuccessResponse<T>: Represents a successful API response. T represents the actual data type.
- ErrorResponse: Represents an unsuccessful response with an error message and optional error details.
- ApiResponse<T>: Allows either a success response or an error response.
 */


// Success helpers
export const sendSuccessResponse = <T>(res: Response, message: string, data: T) => {
    return res.status(200).json({ success: true, message, data })
}

export const sendCreatedResponse = <T>(res: Response, message: string, data: T) => {
    return res.status(201).json({ success: true, message, data })
}


// Error helpers
export const sendBadRequestResponse = (res: Response, message: string, errors: unknown | null=null) => {
    return res.status(400).json({ success: false, message, errors })
}

export const sendUnauthorizedResponse = (res: Response, message: string, errors: unknown | null=null) => {
    return res.status(401).json({ success: false, message, errors })
}

export const sendForbiddenResponse = (res: Response, message: string, errors: unknown | null=null) => {
    return res.status(403).json({ success: false, message, errors })
}

export const sendNotFoundResponse = (res: Response, message: string, errors: unknown | null=null) => {
    return res.status(404).json({ success: false, message, errors })
}

export const sendConflictResponse = (res: Response, message: string, errors: unknown | null=null) => {
    return res.status(409).json({ success: false, message, errors })
}

export const sendInternalErrorResponse = (res: Response, message: string, errors: unknown | null=null) => {
    return res.status(500).json({ success: false, message, errors })
}

export const sendErrorResponse = (
    res: Response,
    statusCode: number,
    message: string,
    errors: unknown | null = null
) => {
    return res.status(statusCode).json({
        success: false,
        message,
        errors
    });
};


// learning notes
/**
- res → Sends the HTTP response.
- message → Describes the result.
- data → Contains the actual result.
 */