"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const token_1 = require("../../utils/security/token");
const user_rebo_1 = require("../../DB/repo/user.rebo");
const User_model_1 = __importDefault(require("../../DB/models/User.model"));
const Token_model_1 = __importDefault(require("../../DB/models/Token.model"));
const token_repo_1 = require("../../DB/repo/token.repo");
class UserService {
    userModel = new user_rebo_1.UserRepo(User_model_1.default);
    tokenModel = new token_repo_1.TokenRepo(Token_model_1.default);
    constructor() { }
    profile = async (req, res) => {
        return res.status(200).json({
            message: "User profile fetched successfully",
            data: {
                user: req.user,
                decoded: req.decoded,
            },
        });
    };
    logOut = async (req, res) => {
        const { flag } = req.body;
        const update = {};
        let statusCode = 200;
        switch (flag) {
            case token_1.LogOutFlagEnum.All:
                update.changeCredentialsTime = new Date();
                break;
            default:
                console.log("req.decoded structure:", req.decoded);
                console.log("userId:", req.decoded?.userId);
                console.log("jwtid:", req.decoded?.jwtid);
                console.log("exp:", req.decoded?.exp);
                await this.tokenModel.create({
                    data: [
                        {
                            userId: req.decoded?.userId,
                            jti: req.decoded?.jwtid,
                            expiresIn: req.decoded?.exp,
                        },
                    ],
                });
                statusCode = 201;
                break;
        }
        await this.userModel.updateOne({ _id: req.decoded?.userId }, update, {
            new: true,
        });
        return res
            .status(statusCode)
            .json({ message: "User logged out successfully" });
    };
    refreshToken = async (req, res) => {
        const credentials = await (0, token_1.createLoginCredentials)(req.decoded?.userId);
        await (0, token_1.createRevokeToken)(req.decoded?.userId, req.decoded?.jwtid, req.decoded?.exp);
        return res.status(200).json({
            message: "Token refreshed successfully",
            data: {
                accessToken: credentials.accessToken,
                refreshToken: credentials.refreshToken,
            },
        });
    };
}
exports.default = new UserService();
