import z from "zod";
import { loginSchema, signupSchema, verifyEmailSchema } from "./auth.validation";

export type ISignup = z.infer<typeof signupSchema.body>;
export type IVerifyEmail = z.infer<typeof verifyEmailSchema.body>;
export type ILogin = z.infer<typeof loginSchema.body>;
