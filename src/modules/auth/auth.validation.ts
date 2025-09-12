import { z } from "zod";
import { generalFeilds } from "../../middleware/validation.middleware";

export const loginSchema = {
  body: z
    .object({
      email: generalFeilds.email,
      password: generalFeilds.password,
      confirmPassword: generalFeilds.confirmPassword,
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

export const signupSchema = {
  body: loginSchema.body
    .safeExtend({
      firstName: generalFeilds.firstName,
      lastName: generalFeilds.lastName,
      phone: generalFeilds.phone,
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

export const verifyEmailSchema = {
  body: z.object({
    email: generalFeilds.email,
    otp: generalFeilds.otp,
  }),
};

export const signupGmail = {
  body: z.strictObject({
    idToken: z.string(),
  }),
};

export const forgotPasswordSchema = {
  body: z.object({
    email: generalFeilds.email,
  }),
};

export const verifyPasswordSchema = {
  body: forgotPasswordSchema.body.safeExtend({
    otp: generalFeilds.otp,
  }),
};

export const resetPasswordSchema = {
  body: verifyPasswordSchema.body.safeExtend({
    password: generalFeilds.password,
    confirmPassword: generalFeilds.confirmPassword,
  }).superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });
    }
  }),
};
