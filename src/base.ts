export class AppError extends Error {
    public readonly status: number;
    public isOperational: boolean;

    constructor(
        message: string,
        status: number = 500,
        isOperational: boolean = true
    ) {
        super(message);
        this.status = status;
        this.isOperational = isOperational;
        this.name = this.constructor.name;

        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}
