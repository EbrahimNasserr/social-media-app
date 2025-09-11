"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalFeilds = exports.validationMiddleware = void 0;
const zod_1 = __importDefault(require("zod"));
const error_response_1 = require("../utils/response/error.response");
const validationMiddleware = (schema) => {
    return (req, res, next) => {
        const errors = [];
        for (const key of Object.keys(schema)) {
            if (!schema[key])
                continue;
            const result = schema[key]?.safeParse(req[key]);
            if (!result.success) {
                errors.push({
                    key: key,
                    issues: result.error.issues.map((issue) => ({
                        message: issue.message,
                        path: issue.path,
                    })),
                });
            }
        }
        if (errors.length > 0) {
            throw new error_response_1.BadRequestError("Validation error", errors);
        }
        next();
    };
};
exports.validationMiddleware = validationMiddleware;
exports.generalFeilds = {
    firstName: zod_1.default.string().min(3, { message: "First name must be at least 3 characters" }),
    lastName: zod_1.default.string().min(3, { message: "Last name must be at least 3 characters" }),
    email: zod_1.default.string().email({ message: "Invalid email address" }),
    otp: zod_1.default.string().min(6, { message: "OTP must be at least 6 characters" }),
    password: zod_1.default
        .string()
        .min(8, { message: "Password must be at least 8 characters" }),
    confirmPassword: zod_1.default
        .string()
        .min(8, { message: "Password must be at least 8 characters" }),
    phone: zod_1.default
        .string()
        .min(10, { message: "Phone number must be at least 10 characters" }),
};
