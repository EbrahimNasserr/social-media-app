import { Request, Response, NextFunction } from "express";
import z, { ZodType } from "zod";
import { BadRequestError } from "../utils/response/error.response";

type KeyReqType = keyof Request;
type SchemaType = Partial<Record<KeyReqType, ZodType>>;

type ErrorType = {
  key: KeyReqType;
  issues: Array<{
    message: string;
    path: (string | number | undefined | symbol)[];
  }>;
};

export const validationMiddleware = (schema: SchemaType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: ErrorType[] = [];

    for (const key of Object.keys(schema) as KeyReqType[]) {
      if (!schema[key]) continue;
      const result = schema[key]?.safeParse(req[key]);
      if (!result.success) {
        errors.push({
          key: key,
          issues: result.error.issues.map((issue) => ({
            message: issue.message,
            path: issue.path,
          })),
        });
      }
    }
    if (errors.length > 0) {
      throw new BadRequestError("Validation error", errors);
    }
    next();
  };
};

export const generalFeilds = {
  firstName: z.string().min(3, { message: "First name must be at least 3 characters" }),
  lastName: z.string().min(3, { message: "Last name must be at least 3 characters" }),
  email: z.string().email({ message: "Invalid email address" }),
  otp: z.string().min(6, { message: "OTP must be at least 6 characters" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" }),
  confirmPassword: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" }),
  phone: z
    .string()
    .min(10, { message: "Phone number must be at least 10 characters" }),
};
