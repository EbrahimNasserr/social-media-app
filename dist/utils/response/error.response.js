"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorHandler = exports.BadRequestError = exports.NotFoundError = exports.ErrorResponse = void 0;
class ErrorResponse extends Error {
    statusCode;
    constructor(message, statusCode, cause) {
        super(message, { cause });
        this.statusCode = statusCode;
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.ErrorResponse = ErrorResponse;
class NotFoundError extends ErrorResponse {
    constructor(message, cause) {
        super(message, 404, cause);
    }
}
exports.NotFoundError = NotFoundError;
class BadRequestError extends ErrorResponse {
    constructor(message, cause) {
        super(message, 400, cause);
    }
}
exports.BadRequestError = BadRequestError;
const globalErrorHandler = (err, req, res, next) => {
    return res.status(err.statusCode || 500).json({
        message: err.message,
        error: err.cause,
        stack: process.env.MOD === "development" ? err.stack : null,
    });
};
exports.globalErrorHandler = globalErrorHandler;
