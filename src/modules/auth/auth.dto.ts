import z from "zod";
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, signupGmail, signupSchema, verifyEmailSchema, verifyPasswordSchema } from "./auth.validation";

export type ISignup = z.infer<typeof signupSchema.body>;
export type IVerifyEmail = z.infer<typeof verifyEmailSchema.body>;
export type ILogin = z.infer<typeof loginSchema.body>;
export type ISignupGmail = z.infer<typeof signupGmail.body>;
export type IForgotPassword = z.infer<typeof forgotPasswordSchema.body>;
export type IVerifyPassword = z.infer<typeof verifyPasswordSchema.body>;
export type IResetPassword = z.infer<typeof resetPasswordSchema.body>;