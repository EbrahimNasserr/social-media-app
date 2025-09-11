"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorization = exports.authMiddleware = void 0;
const token_1 = require("../utils/security/token");
const error_response_1 = require("../utils/response/error.response");
const authMiddleware = (tokenType = token_1.TokenTypeEnum.Access) => {
    return async (req, res, next) => {
        if (!req.headers.authorization) {
            throw new error_response_1.BadRequestError("Authorization header is required", {
                key: "authorization",
                issues: [
                    {
                        message: "Authorization header is required",
                        path: ["authorization"],
                    },
                ],
            });
        }
        const { authorization } = req.headers;
        const { user, decoded } = await (0, token_1.decodedToken)({ authorization: authorization });
        req.user = user;
        req.decoded = decoded;
        next();
    };
};
exports.authMiddleware = authMiddleware;
const authorization = (accessRoles, tokenType = token_1.TokenTypeEnum.Access) => {
    return async (req, res, next) => {
        if (!req.headers.authorization) {
            throw new error_response_1.BadRequestError("Authorization header is required", {
                key: "authorization",
                issues: [
                    {
                        message: "Authorization header is required",
                        path: ["authorization"],
                    },
                ],
            });
        }
        const { authorization } = req.headers;
        const { user, decoded } = await (0, token_1.decodedToken)({ authorization: authorization }, tokenType);
        if (!accessRoles.includes(user.role)) {
            throw new error_response_1.UnauthorizedError("User is not authorized to access this resource", {
                key: "accessRoles",
                issues: [
                    {
                        message: "User is not authorized to access this resource",
                        path: ["role"],
                    },
                ],
            });
        }
        req.user = user;
        req.decoded = decoded;
        next();
    };
};
exports.authorization = authorization;
