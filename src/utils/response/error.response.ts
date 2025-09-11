import type { NextFunction, Request, Response } from "express";

export interface IError extends Error {
  statusCode: number;
}

export class ErrorResponse extends Error {
  constructor(message: string, public statusCode: number, cause?: unknown) {
    super(message, { cause });
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends ErrorResponse {
  constructor(message: string, cause?: unknown) {
    super(message, 404, cause);
  }
}

export class BadRequestError extends ErrorResponse {
  constructor(message: string, cause?: unknown) {
    super(message, 400, cause);
  }
}

export class ConflictError extends ErrorResponse {
  constructor(message: string, cause?: unknown) {
    super(message, 409, cause);
  }
}

export class UnauthorizedError extends ErrorResponse {
  constructor(message: string, cause?: unknown) {
    super(message, 401, cause);
  }
}

export const globalErrorHandler = (
  err: IError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  return res.status(err.statusCode || 500).json({
    message: err.message,
    error: err.cause,
    stack: process.env.MOD === "development" ? err.stack : null,
  });
};
