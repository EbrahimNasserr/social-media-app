import z from "zod";
import { LogOutFlagEnum } from "../../utils/security/token";

export const logOutSchema = {
    body: z.strictObject({
        flag: z.enum(LogOutFlagEnum).default(LogOutFlagEnum.Only),
    })
}