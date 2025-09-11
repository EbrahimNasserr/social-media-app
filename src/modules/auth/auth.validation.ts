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
