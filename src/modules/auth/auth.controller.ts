import { Router } from "express";
import AuthService from "./auth.service";
import { validationMiddleware } from "../../middleware/validation.middleware";
import { loginSchema, signupSchema, verifyEmailSchema } from "./auth.validation";

const router = Router();

router.post("/signup", validationMiddleware(signupSchema), AuthService.signup);
router.post("/login", validationMiddleware(loginSchema), AuthService.login);
router.post("/verify-email", validationMiddleware(verifyEmailSchema), AuthService.verifyEmail);

export default router;
