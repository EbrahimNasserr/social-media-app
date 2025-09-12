"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const User_model_1 = __importDefault(require("../../DB/models/User.model"));
const error_response_1 = require("../../utils/response/error.response");
const hash_security_1 = require("../../utils/security/hash.security");
const crypto_1 = require("../../utils/security/crypto");
const token_1 = require("../../utils/security/token");
const email_event_1 = require("../../utils/event/email.event");
const user_rebo_1 = require("../../DB/repo/user.rebo");
const error_response_2 = require("../../utils/response/error.response");
const google_auth_library_1 = require("google-auth-library");
const User_model_2 = require("../../DB/models/User.model");
class AuthService {
    userModel = new user_rebo_1.UserRepo(User_model_1.default);
    constructor() { }
    async verifyGmailToken(idToken) {
        const client = new google_auth_library_1.OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken: idToken,
            audience: process.env.GOOGLE_CLIENT_ID?.split(",") || [],
        });
        const payload = ticket.getPayload();
        if (!payload) {
            throw new error_response_1.BadRequestError("Failed to verify Google token");
        }
        return payload;
    }
    signup = async (req, res) => {
        const { firstName, lastName, email, phone, password } = req.body;
        const findUser = await this.userModel.findOne({ email });
        if (findUser) {
            throw new error_response_2.ConflictError("User already exists", {
                path: "email",
                message: "User already exists",
            });
        }
        const hashedPassword = await (0, hash_security_1.hashPassword)(password);
        const encryptedPhone = (0, crypto_1.encrypt)(phone, process.env.CRYPTO_SECRET_KEY);
        const otp = Math.floor(100000 + Math.random() * 900000);
        const hashedOtp = await (0, hash_security_1.hashPassword)(otp.toString());
        const user = await this.userModel.createUser({
            data: [
                {
                    firstName,
                    lastName,
                    email,
                    phone: encryptedPhone,
                    password: hashedPassword,
                    confirmEmailOtp: hashedOtp,
                    confirmEmailOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
                },
            ],
        });
        const accessToken = (0, token_1.generateAccessToken)(user._id, process.env.JWT_ACCESS_SECRET_KEY_USER, "1h", Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15));
        const refreshToken = (0, token_1.generateAccessToken)(user._id, process.env.JWT_ACCESS_SECRET_KEY_USER, "7d", Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15));
        email_event_1.emailEmitter.emit("sendEmail", user.email, otp, user.username);
        return res.status(201).json({
            message: "User created successfully",
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                phone: (0, crypto_1.decrypt)(user.phone, process.env.CRYPTO_SECRET_KEY),
            },
            accessToken,
            refreshToken,
        });
    };
    login = async (req, res) => {
        const { email, password } = req.body;
        const user = await this.userModel.findOne({ email });
        if (!user) {
            throw new error_response_1.NotFoundError("User not found", { path: "email" });
        }
        const isPasswordValid = await (0, hash_security_1.comparePassword)(password, user.password);
        if (!isPasswordValid) {
            throw new error_response_1.BadRequestError("Invalid password", { path: "password" });
        }
        if (!user.confirmEmail) {
            throw new error_response_1.BadRequestError("Email not verified", { path: "email" });
        }
        const { accessToken, refreshToken } = await (0, token_1.createLoginCredentials)(user._id, user.role);
        return res.status(200).json({
            message: "User logged in successfully",
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                phone: (0, crypto_1.decrypt)(user.phone, process.env.CRYPTO_SECRET_KEY),
            },
            accessToken,
            refreshToken,
        });
    };
    verifyEmail = async (req, res) => {
        const { email, otp } = req.body;
        const user = await this.userModel.findOne({
            email,
            confirmEmail: { $exists: false },
            confirmEmailOtp: { $exists: true },
        });
        if (!user) {
            throw new error_response_1.BadRequestError("email already verified");
        }
        const isOtpValid = await (0, hash_security_1.comparePassword)(otp, user.confirmEmailOtp);
        if (!isOtpValid) {
            throw new error_response_1.BadRequestError("Invalid OTP", { path: "otp" });
        }
        if (user.confirmEmailOtpExpiresAt &&
            user.confirmEmailOtpExpiresAt < new Date()) {
            throw new error_response_1.BadRequestError("OTP expired", { path: "otp" });
        }
        await this.userModel.findByIdAndUpdate(user._id, {
            confirmEmail: new Date(),
            confirmEmailOtp: null,
            confirmEmailOtpExpiresAt: null,
        });
        return res.status(200).json({ message: "Email verified successfully" });
    };
    loginGmail = async (req, res) => {
        const { idToken } = req.body;
        const { email } = await this.verifyGmailToken(idToken);
        const findUser = await this.userModel.findOne({
            email,
            provider: User_model_2.ProviderEnum.GOOGLE,
        });
        if (!findUser) {
            throw new error_response_1.NotFoundError("User not found", { path: "email" });
        }
        const { accessToken, refreshToken } = await (0, token_1.createLoginCredentials)(findUser._id, findUser.role);
        return res.status(200).json({
            message: "User signed up successfully",
            accessToken,
            refreshToken,
        });
    };
    signupGmail = async (req, res) => {
        const { idToken } = req.body;
        const { email, family_name, given_name, picture } = await this.verifyGmailToken(idToken);
        const findUser = await this.userModel.findOne({ email });
        if (findUser) {
            if (findUser.provider === User_model_2.ProviderEnum.GOOGLE) {
                return await this.loginGmail(req, res);
            }
            else {
                throw new error_response_2.ConflictError("Email already in use", {
                    path: "email",
                    message: "Email already in use",
                });
            }
        }
        const [newUser] = (await this.userModel.createUser({
            data: [
                {
                    firstName: given_name,
                    lastName: family_name,
                    picture: picture,
                    email: email,
                    provider: User_model_2.ProviderEnum.GOOGLE,
                    confirmEmail: new Date(),
                },
            ],
        })) || [];
        if (!newUser) {
            throw new error_response_1.BadRequestError("Failed to create user");
        }
        const { accessToken, refreshToken } = await (0, token_1.createLoginCredentials)(newUser._id, newUser.role);
        return res.status(200).json({
            message: "User signed up successfully",
            accessToken,
            refreshToken,
        });
    };
    forgotPassword = async (req, res) => {
        const { email } = req.body;
        const user = await this.userModel.findOne({
            email,
            provider: User_model_2.ProviderEnum.SYSTEM,
            confirmEmail: { $exists: true },
        });
        if (!user) {
            throw new error_response_1.NotFoundError("User not found", { path: "email" });
        }
        const otp = Math.floor(100000 + Math.random() * 900000);
        const hashedOtp = await (0, hash_security_1.hashPassword)(otp.toString());
        const updatedUser = await this.userModel.updateOne({ email }, {
            resetPasswordOtp: hashedOtp,
            resetPasswordOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        });
        if (!updatedUser) {
            throw new error_response_1.BadRequestError("Failed to update user");
        }
        email_event_1.emailEmitter.emit("resetPassword", user.email, otp, user.username);
        return res.status(200).json({
            message: "OTP sent successfully",
        });
    };
    verifyPassword = async (req, res) => {
        const { email, otp } = req.body;
        const user = await this.userModel.findOne({
            email,
            provider: User_model_2.ProviderEnum.SYSTEM,
            resetPasswordOtp: { $exists: true },
        });
        if (!user) {
            throw new error_response_1.NotFoundError("User not found");
        }
        const isOtpValid = await (0, hash_security_1.comparePassword)(otp, user.resetPasswordOtp);
        if (!isOtpValid) {
            throw new error_response_1.BadRequestError("Invalid OTP", { path: "otp" });
        }
        if (user.resetPasswordOtpExpiresAt &&
            user.resetPasswordOtpExpiresAt < new Date()) {
            throw new error_response_1.BadRequestError("OTP expired", { path: "otp" });
        }
        await this.userModel.updateOne({ email }, {
            resetPasswordOtp: null,
            resetPasswordOtpExpiresAt: null,
        });
        return res.status(200).json({ message: "Password verified successfully" });
    };
    resetPassword = async (req, res) => {
        const { email, otp, password } = req.body;
        const user = await this.userModel.findOne({
            email,
            provider: User_model_2.ProviderEnum.SYSTEM,
            resetPasswordOtp: { $exists: true },
        });
        if (!user) {
            throw new error_response_1.NotFoundError("User not found");
        }
        const hashedPassword = await (0, hash_security_1.hashPassword)(password);
        const updatedUser = await this.userModel.updateOne({ email }, {
            password: hashedPassword,
            changeCredentialsTime: new Date(),
            $unset: { resetPasswordOtp: 1, resetPasswordOtpExpiresAt: 1 },
        });
        if (!updatedUser) {
            throw new error_response_1.BadRequestError("Failed to update user");
        }
        return res.status(200).json({ message: "Password reset successfully" });
    };
}
exports.default = new AuthService();
