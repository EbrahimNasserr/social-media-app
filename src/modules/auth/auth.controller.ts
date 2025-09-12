import { Router } from "express";
import AuthService from "./auth.service";
import { validationMiddleware } from "../../middleware/validation.middleware";
import {
  forgotPasswordSchema,
  loginSchema,
  signupGmail,
  signupSchema,
  verifyEmailSchema,
  verifyPasswordSchema,
  resetPasswordSchema,
} from "./auth.validation";

const router = Router();

router.post("/signup", validationMiddleware(signupSchema), AuthService.signup);
router.post("/login", validationMiddleware(loginSchema), AuthService.login);
router.post(
  "/signup-gmail",
  validationMiddleware(signupGmail),
  AuthService.signupGmail
);
router.post(
  "/verify-email",
  validationMiddleware(verifyEmailSchema),
  AuthService.verifyEmail
);
router.post(
  "/login-gmail",
  validationMiddleware(signupGmail),
  AuthService.loginGmail
);
router.patch(
  "/forgot-password",
  validationMiddleware(forgotPasswordSchema),
  AuthService.forgotPassword
);
router.patch(
  "/verify-password",
  validationMiddleware(verifyPasswordSchema),
  AuthService.verifyPassword
);
router.patch(
  "/reset-password",
  validationMiddleware(resetPasswordSchema),
  AuthService.resetPassword
);

export default router;
