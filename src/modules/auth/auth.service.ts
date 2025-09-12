import { Request, Response } from "express";
import UserModel from "../../DB/models/User.model";
import {
  BadRequestError,
  NotFoundError,
} from "../../utils/response/error.response";
import {
  comparePassword,
  hashPassword,
} from "../../utils/security/hash.security";
import { decrypt, encrypt } from "../../utils/security/crypto";
import {
  createLoginCredentials,
  generateAccessToken,
} from "../../utils/security/token";
import { emailEmitter } from "../../utils/event/email.event";
import { UserRepo } from "../../DB/repo/user.rebo";
import { ConflictError } from "../../utils/response/error.response";
import { ILogin, IVerifyEmail, ISignupGmail } from "./auth.dto";
import { ISignup } from "./auth.dto";
import { Secret } from "jsonwebtoken";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { ProviderEnum } from "../../DB/models/User.model";
import { IForgotPassword, IResetPassword, IVerifyPassword } from "./auth.dto";

class AuthService {
  private userModel = new UserRepo(UserModel);
  constructor() {}

  private async verifyGmailToken(idToken: string): Promise<TokenPayload> {
    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
      idToken: idToken,
      audience: process.env.GOOGLE_CLIENT_ID?.split(",") || [],
    });
    const payload = ticket.getPayload();
    if (!payload) {
      throw new BadRequestError("Failed to verify Google token");
    }
    return payload;
  }

  signup = async (req: Request, res: Response): Promise<Response> => {
    const { firstName, lastName, email, phone, password }: ISignup = req.body;
    const findUser = await this.userModel.findOne({ email });
    if (findUser) {
      throw new ConflictError("User already exists", {
        path: "email",
        message: "User already exists",
      });
    }
    const hashedPassword = await hashPassword(password);
    const encryptedPhone = encrypt(
      phone,
      process.env.CRYPTO_SECRET_KEY as string
    );
    const otp = Math.floor(100000 + Math.random() * 900000);
    const hashedOtp = await hashPassword(otp.toString());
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
    const accessToken = generateAccessToken(
      user._id,
      process.env.JWT_ACCESS_SECRET_KEY_USER as Secret,
      "1h",
      Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15)
    );
    const refreshToken = generateAccessToken(
      user._id,
      process.env.JWT_ACCESS_SECRET_KEY_USER as Secret,
      "7d",
      Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15)
    );
    emailEmitter.emit("sendEmail", user.email, otp, user.username);
    return res.status(201).json({
      message: "User created successfully",
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: decrypt(
          user.phone as string,
          process.env.CRYPTO_SECRET_KEY as string
        ),
      },
      accessToken,
      refreshToken,
    });
  };

  login = async (req: Request, res: Response): Promise<Response> => {
    const { email, password }: ILogin = req.body;
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new NotFoundError("User not found", { path: "email" });
    }
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new BadRequestError("Invalid password", { path: "password" });
    }
    if (!user.confirmEmail) {
      throw new BadRequestError("Email not verified", { path: "email" });
    }
    const { accessToken, refreshToken } = await createLoginCredentials(
      user._id,
      user.role
    );
    return res.status(200).json({
      message: "User logged in successfully",
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: decrypt(
          user.phone as string,
          process.env.CRYPTO_SECRET_KEY as string
        ),
      },
      accessToken,
      refreshToken,
    });
  };

  verifyEmail = async (req: Request, res: Response): Promise<Response> => {
    const { email, otp }: IVerifyEmail = req.body;
    const user: any = await this.userModel.findOne({
      email,
      confirmEmail: { $exists: false },
      confirmEmailOtp: { $exists: true },
    });
    if (!user) {
      throw new BadRequestError("email already verified");
    }
    const isOtpValid = await comparePassword(
      otp,
      user.confirmEmailOtp as string
    );
    if (!isOtpValid) {
      throw new BadRequestError("Invalid OTP", { path: "otp" });
    }
    if (
      user.confirmEmailOtpExpiresAt &&
      user.confirmEmailOtpExpiresAt < new Date()
    ) {
      throw new BadRequestError("OTP expired", { path: "otp" });
    }
    await this.userModel.findByIdAndUpdate(user._id, {
      confirmEmail: new Date(),
      confirmEmailOtp: null,
      confirmEmailOtpExpiresAt: null,
    });
    return res.status(200).json({ message: "Email verified successfully" });
  };

  loginGmail = async (req: Request, res: Response): Promise<Response> => {
    const { idToken }: ISignupGmail = req.body;
    const { email } = await this.verifyGmailToken(idToken);
    const findUser = await this.userModel.findOne({
      email,
      provider: ProviderEnum.GOOGLE,
    });
    if (!findUser) {
      throw new NotFoundError("User not found", { path: "email" });
    }
    const { accessToken, refreshToken } = await createLoginCredentials(
      findUser._id,
      findUser.role
    );
    return res.status(200).json({
      message: "User signed up successfully",
      accessToken,
      refreshToken,
    });
  };

  signupGmail = async (req: Request, res: Response): Promise<Response> => {
    const { idToken }: ISignupGmail = req.body;
    const { email, family_name, given_name, picture } =
      await this.verifyGmailToken(idToken);
    const findUser = await this.userModel.findOne({ email });
    if (findUser) {
      if (findUser.provider === ProviderEnum.GOOGLE) {
        return await this.loginGmail(req, res);
      } else {
        throw new ConflictError("Email already in use", {
          path: "email",
          message: "Email already in use",
        });
      }
    }
    const [newUser]: any =
      (await this.userModel.createUser({
        data: [
          {
            firstName: given_name as string,
            lastName: family_name as string,
            picture: picture as string,
            email: email as string,
            provider: ProviderEnum.GOOGLE,
            confirmEmail: new Date(),
          },
        ],
      })) || [];
    if (!newUser) {
      throw new BadRequestError("Failed to create user");
    }
    const { accessToken, refreshToken } = await createLoginCredentials(
      newUser._id,
      newUser.role
    );
    return res.status(200).json({
      message: "User signed up successfully",
      accessToken,
      refreshToken,
    });
  };

  forgotPassword = async (req: Request, res: Response): Promise<Response> => {
    const { email }: IForgotPassword = req.body;
    const user = await this.userModel.findOne({
      email,
      provider: ProviderEnum.SYSTEM,
      confirmEmail: { $exists: true },
    });
    if (!user) {
      throw new NotFoundError("User not found", { path: "email" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);
    const hashedOtp = await hashPassword(otp.toString());
    const updatedUser = await this.userModel.updateOne(
      { email },
      {
        resetPasswordOtp: hashedOtp,
        resetPasswordOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      }
    );
    if (!updatedUser) {
      throw new BadRequestError("Failed to update user");
    }
    emailEmitter.emit("resetPassword", user.email, otp, user.username);

    return res.status(200).json({
      message: "OTP sent successfully",
    });
  };

  verifyPassword = async (req: Request, res: Response): Promise<Response> => {
    const { email, otp }: IVerifyPassword = req.body;
    const user = await this.userModel.findOne({
      email,
      provider: ProviderEnum.SYSTEM,
      resetPasswordOtp: { $exists: true },
    });
    if (!user) {
      throw new NotFoundError("User not found");
    }
    const isOtpValid = await comparePassword(
      otp,
      user.resetPasswordOtp as string
    );
    if (!isOtpValid) {
      throw new BadRequestError("Invalid OTP", { path: "otp" });
    }
    if (
      user.resetPasswordOtpExpiresAt &&
      user.resetPasswordOtpExpiresAt < new Date()
    ) {
      throw new BadRequestError("OTP expired", { path: "otp" });
    }
    await this.userModel.updateOne(
      { email },
      {
        resetPasswordOtp: null,
        resetPasswordOtpExpiresAt: null,
      }
    );
    return res.status(200).json({ message: "Password verified successfully" });
  };

  resetPassword = async (req: Request, res: Response): Promise<Response> => {
    const { email, otp, password }: IResetPassword = req.body;
    const user = await this.userModel.findOne({
      email,
      provider: ProviderEnum.SYSTEM,
      resetPasswordOtp: { $exists: true },
    });
    if (!user) {
      throw new NotFoundError("User not found");
    }
    const hashedPassword = await hashPassword(password);
    const updatedUser = await this.userModel.updateOne(
      { email },
      {
        password: hashedPassword,
        changeCredentialsTime: new Date(),
        $unset: { resetPasswordOtp: 1, resetPasswordOtpExpiresAt: 1 },
      }
    );
    if (!updatedUser) {
      throw new BadRequestError("Failed to update user");
    }
    return res.status(200).json({ message: "Password reset successfully" });
  };
}

export default new AuthService();
