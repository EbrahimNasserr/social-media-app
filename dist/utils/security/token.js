"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.decodedToken = exports.createLoginCredentials = exports.getSignatureLevel = exports.detectSignatureLevel = exports.verifyToken = exports.generateAccessToken = exports.createRevokeToken = exports.LogOutFlagEnum = exports.TokenTypeEnum = exports.SignatureLevelEnum = void 0;
const jsonwebtoken_1 = require("jsonwebtoken");
const User_model_1 = __importStar(require("../../DB/models/User.model"));
const error_response_1 = require("../response/error.response");
const user_rebo_1 = require("../../DB/repo/user.rebo");
const Token_model_1 = __importDefault(require("../../DB/models/Token.model"));
const token_repo_1 = require("../../DB/repo/token.repo");
var SignatureLevelEnum;
(function (SignatureLevelEnum) {
    SignatureLevelEnum["Bearer"] = "Bearer";
    SignatureLevelEnum["System"] = "System";
})(SignatureLevelEnum || (exports.SignatureLevelEnum = SignatureLevelEnum = {}));
var TokenTypeEnum;
(function (TokenTypeEnum) {
    TokenTypeEnum["Access"] = "access";
    TokenTypeEnum["Refresh"] = "refresh";
})(TokenTypeEnum || (exports.TokenTypeEnum = TokenTypeEnum = {}));
var LogOutFlagEnum;
(function (LogOutFlagEnum) {
    LogOutFlagEnum["All"] = "all";
    LogOutFlagEnum["Only"] = "only";
})(LogOutFlagEnum || (exports.LogOutFlagEnum = LogOutFlagEnum = {}));
const generateAccessToken = (userId, secretKey, expiresIn, jwtid) => {
    const options = { expiresIn: expiresIn };
    return (0, jsonwebtoken_1.sign)({ userId, jwtid }, secretKey, options);
};
exports.generateAccessToken = generateAccessToken;
const verifyToken = (token, secretKey) => {
    return (0, jsonwebtoken_1.verify)(token, secretKey);
};
exports.verifyToken = verifyToken;
const getSignatureLevel = async (signatureLevel = SignatureLevelEnum.Bearer) => {
    let signatures = { access_signature: SignatureLevelEnum.Bearer, refresh_signature: SignatureLevelEnum.Bearer };
    switch (signatureLevel) {
        case SignatureLevelEnum.System:
            signatures.access_signature = process.env.JWT_ACCESS_SECRET_KEY_ADMIN;
            signatures.refresh_signature = process.env.JWT_ACCESS_SECRET_KEY_ADMIN;
            break;
        default:
            signatures.access_signature = process.env.JWT_ACCESS_SECRET_KEY_USER;
            signatures.refresh_signature = process.env.JWT_ACCESS_SECRET_KEY_USER;
            break;
    }
    return signatures;
};
exports.getSignatureLevel = getSignatureLevel;
const detectSignatureLevel = async (role = User_model_1.RoleEnum.user) => {
    let signatureLevel = SignatureLevelEnum.Bearer;
    switch (role) {
        case User_model_1.RoleEnum.admin:
            signatureLevel = SignatureLevelEnum.System;
            break;
        default:
            signatureLevel = SignatureLevelEnum.Bearer;
            break;
    }
    return signatureLevel;
};
exports.detectSignatureLevel = detectSignatureLevel;
const createLoginCredentials = async (userId, role = User_model_1.RoleEnum.user) => {
    const signatureLevel = await detectSignatureLevel(role);
    const signatures = await getSignatureLevel(signatureLevel);
    const jwtid = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const accessToken = generateAccessToken(userId, signatures.access_signature, "1h", jwtid);
    const refreshToken = generateAccessToken(userId, signatures.refresh_signature, "7d", jwtid);
    return { accessToken, refreshToken };
};
exports.createLoginCredentials = createLoginCredentials;
const decodedToken = async ({ authorization }, tokenType = TokenTypeEnum.Access) => {
    const userModel = new user_rebo_1.UserRepo(User_model_1.default);
    const [bearerKey, token] = authorization.split(" ");
    if (!bearerKey || !token) {
        throw new error_response_1.UnauthorizedError("Invalid token");
    }
    const signatures = await getSignatureLevel(bearerKey);
    const decoded = await verifyToken(token, tokenType === TokenTypeEnum.Access
        ? signatures.access_signature
        : signatures.refresh_signature);
    let userId;
    if (typeof decoded === "object" && decoded !== null && "_id" in decoded) {
        userId = decoded._id;
    }
    else if (typeof decoded === "object" && decoded !== null && "userId" in decoded) {
        userId = decoded.userId;
    }
    if (!userId) {
        throw new error_response_1.UnauthorizedError("Invalid token");
    }
    const user = await userModel.findOne({ _id: userId });
    if (!user) {
        throw new error_response_1.UnauthorizedError("User not found");
    }
    return { user, decoded };
};
exports.decodedToken = decodedToken;
const createRevokeToken = async (userId, jwtid, expiresIn) => {
    const tokenModel = new token_repo_1.TokenRepo(Token_model_1.default);
    const [result] = await tokenModel.create({ data: [{ userId, jti: jwtid, expiresIn }] });
    if (!result) {
        throw new error_response_1.UnauthorizedError("Failed to create revoke token");
    }
    return result;
};
exports.createRevokeToken = createRevokeToken;
