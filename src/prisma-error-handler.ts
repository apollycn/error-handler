import { 
    PrismaClientValidationError, 
    PrismaClientKnownRequestError, 
    PrismaClientInitializationError, 
    PrismaClientRustPanicError 
} from "@prisma/client/runtime/library";
import { 
    PrismaError, 
    PrismaInvalidDataError, 
    PrismaUniqueConstraintError, 
    PrismaRecordNotFoundError, 
    PrismaForeignKeyError, 
    PrismaRequiredRelationError, 
    PrismaConnectionError, 
    PrismaTableNotFoundError 
} from "./prisma-errors";

export function handlePrismaError(error: unknown): PrismaError | null {
    if (error instanceof PrismaClientInitializationError) {
        return new PrismaConnectionError("Failed to initialize database connection");
    }

    if (error instanceof PrismaClientRustPanicError) {
        return new PrismaError("Database engine crashed", 500, "PANIC", undefined);
    }

    // Handle Prisma validation errors
    if (error instanceof PrismaClientValidationError) {
        return new PrismaInvalidDataError("Invalid data provided");
    }

    // Handle known Prisma request errors
    if (!(error instanceof PrismaClientKnownRequestError)) {
        return null;
    }

    switch (error.code) {
        case "P2002": {
            // Unique constraint violation
            const field = (error.meta?.target as string[])?.[0] || "field";
            return new PrismaUniqueConstraintError(field);
        }

        case "P2025": {
            // Record not found
            return new PrismaRecordNotFoundError();
        }

        case "P2003": {
            // Foreign key constraint violation
            return new PrismaForeignKeyError();
        }

        case "P2014": {
            // Required relation violation
            return new PrismaRequiredRelationError();
        }

        case "P1001": {
            // Connection error
            return new PrismaConnectionError();
        }

        case "P2000": {
            // Invalid data
            return new PrismaInvalidDataError();
        }

        case "P2021": {
            // Table doesn't exist
            return new PrismaTableNotFoundError();
        }

        case "P2011": {
            // Null constraint violation
            return new PrismaError("Required field is missing", 400, "P2011");
        }

        case "P2012": {
            // Missing required value
            return new PrismaError("Missing required value", 400, "P2012");
        }

        case "P2013": {
            // Missing required argument
            return new PrismaError("Missing required argument", 400, "P2013");
        }

        default: {
            // Generic Prisma error
            return new PrismaError(
                "Database operation failed",
                400,
                error.code,
                error.meta
            );
        }
    }
}
