import { Router } from "express";
import userService from "./user.service";
import {
  authMiddleware,
  authorization,
} from "../../middleware/auth.middleware";
import { validationMiddleware } from "../../middleware/validation.middleware";
import { logOutSchema } from "./user.validation";
import { RoleEnum } from "../../DB/models/User.model";
import { TokenTypeEnum } from "../../utils/security/token";

const router = Router();

router.get("/profile", authMiddleware(), userService.profile);
router.post("/refresh-token", authMiddleware(TokenTypeEnum.Refresh), userService.refreshToken);
router.post(
  "/logout",
  authorization([RoleEnum.admin]),
  validationMiddleware(logOutSchema),
  userService.logOut
);

export default router;
