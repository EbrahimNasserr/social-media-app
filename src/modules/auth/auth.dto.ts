import z from "zod";
import { signupSchema } from "./auth.validation";

export type ISignup = z.infer<typeof signupSchema.body>;
