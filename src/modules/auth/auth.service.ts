import { Request, Response } from "express";
import UserModel from "../../DB/models/User.model";
import { BadRequestError } from "../../utils/response/error.response";
import {
  comparePassword,
  hashPassword,
} from "../../utils/security/hash.security";
import { decrypt, encrypt } from "../../utils/security/crypto";
import { generateAccessToken } from "../../utils/security/token";
import { emailEmitter } from "../../utils/event/email.event";

class AuthService {
  constructor() {}

  signup = async (req: Request, res: Response): Promise<Response> => {
    const { name, email, phone, password, confirmPassword } = req.body;
    const findUser = await UserModel.findOne({ email });
    if (findUser) {
      throw new BadRequestError("User already exists", {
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
    const user = await UserModel.create({
      name,
      email,
      phone: encryptedPhone,
      password: hashedPassword,
      confirmPassword,
      confirmEmailOtp: hashedOtp,
      confirmEmailOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });
    const accessToken = generateAccessToken(
      user._id,
      process.env.JWT_ACCESS_SECRET_KEY as string,
      "1h"
    );
    const refreshToken = generateAccessToken(
      user._id,
      process.env.JWT_REFRESH_SECRET_KEY as string,
      "7d"
    );
    emailEmitter.emit("sendEmail", user.email, otp, user.name);
    return res.status(201).json({
      message: "User created successfully",
      user: {
        _id: user._id,
        name: user.name,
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
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) {
      throw new BadRequestError("User not found", { path: "email" });
    }
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new BadRequestError("Invalid password", { path: "password" });
    }
    if (!user.confirmEmail) {
      throw new BadRequestError("Email not verified", { path: "email" });
    }
    const accessToken = generateAccessToken(
      user._id,
      process.env.JWT_ACCESS_SECRET_KEY as string,
      "1h"
    );
    const refreshToken = generateAccessToken(
      user._id,
      process.env.JWT_REFRESH_SECRET_KEY as string,
      "7d"
    );
    return res.status(200).json({
      message: "User logged in successfully",
      user: {
        _id: user._id,
        name: user.name,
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
    const { email, otp } = req.body;
    const user = await UserModel.findOne({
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
    await UserModel.findByIdAndUpdate(user._id, {
      confirmEmail: new Date(),
      confirmEmailOtp: null,
      confirmEmailOtpExpiresAt: null,
    });
    return res.status(200).json({ message: "Email verified successfully" });
  };
}

export default new AuthService();
