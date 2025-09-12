"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_service_1 = __importDefault(require("./user.service"));
const auth_middleware_1 = require("../../middleware/auth.middleware");
const validation_middleware_1 = require("../../middleware/validation.middleware");
const user_validation_1 = require("./user.validation");
const User_model_1 = require("../../DB/models/User.model");
const token_1 = require("../../utils/security/token");
const router = (0, express_1.Router)();
router.get("/profile", (0, auth_middleware_1.authMiddleware)(), user_service_1.default.profile);
router.post("/refresh-token", (0, auth_middleware_1.authMiddleware)(token_1.TokenTypeEnum.Refresh), user_service_1.default.refreshToken);
router.post("/logout", (0, auth_middleware_1.authorization)([User_model_1.RoleEnum.admin]), (0, validation_middleware_1.validationMiddleware)(user_validation_1.logOutSchema), user_service_1.default.logOut);
exports.default = router;
