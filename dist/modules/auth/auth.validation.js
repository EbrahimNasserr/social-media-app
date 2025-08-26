"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.signupSchema = exports.loginSchema = void 0;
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
        name: validation_middleware_1.generalFeilds.name,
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
