export class AppError extends Error {
    public readonly statusCode: number;
    public readonly errors: unknown | null

    constructor(statusCode: number, message: string, errors: unknown | null = null) {

        super(message)

        this.statusCode = statusCode
        this.errors = errors
        this.name = "AppError"
    }

}