import z from "zod";
import { logOutSchema } from "./user.validation";

export type ILogOut = z.infer<typeof logOutSchema.body>;