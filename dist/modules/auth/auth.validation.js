"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordSchema = exports.verifyPasswordSchema = exports.forgotPasswordSchema = exports.signupGmail = exports.verifyEmailSchema = exports.signupSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
const validation_middleware_1 = require("../../middleware/validation.middleware");
exports.loginSchema = {
    body: zod_1.z
        .object({
        email: validation_middleware_1.generalFeilds.email,
        password: validation_middleware_1.generalFeilds.password,
        confirmPassword: validation_middleware_1.generalFeilds.confirmPassword,
    })
        .superRefine((data, ctx) => {
        if (data.password !== data.confirmPassword) {
            ctx.addIssue({
                code: "custom",
                message: "Passwords do not match",
                path: ["confirmPassword"],
            });
        }
    }),
};
exports.signupSchema = {
    body: exports.loginSchema.body
        .safeExtend({
        firstName: validation_middleware_1.generalFeilds.firstName,
        lastName: validation_middleware_1.generalFeilds.lastName,
        phone: validation_middleware_1.generalFeilds.phone,
    })
        .superRefine((data, ctx) => {
        if (data.password !== data.confirmPassword) {
            ctx.addIssue({
                code: "custom",
                message: "Passwords do not match",
                path: ["confirmPassword"],
            });
        }
    }),
};
exports.verifyEmailSchema = {
    body: zod_1.z.object({
        email: validation_middleware_1.generalFeilds.email,
        otp: validation_middleware_1.generalFeilds.otp,
    }),
};
exports.signupGmail = {
    body: zod_1.z.strictObject({
        idToken: zod_1.z.string(),
    }),
};
exports.forgotPasswordSchema = {
    body: zod_1.z.object({
        email: validation_middleware_1.generalFeilds.email,
    }),
};
exports.verifyPasswordSchema = {
    body: exports.forgotPasswordSchema.body.safeExtend({
        otp: validation_middleware_1.generalFeilds.otp,
    }),
};
exports.resetPasswordSchema = {
    body: exports.verifyPasswordSchema.body.safeExtend({
        password: validation_middleware_1.generalFeilds.password,
        confirmPassword: validation_middleware_1.generalFeilds.confirmPassword,
    }).superRefine((data, ctx) => {
        if (data.password !== data.confirmPassword) {
            ctx.addIssue({
                code: "custom",
                message: "Passwords do not match",
                path: ["confirmPassword"],
            });
        }
    }),
};
