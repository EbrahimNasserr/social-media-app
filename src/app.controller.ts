import express from "express";
import type { Express, Request, Response } from "express";
// Third party packages
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { config } from "dotenv";
import { resolve } from "node:path";
// Routes
import authRouter from "./modules/auth/auth.controller";
import userRouter from "./modules/user/user.controller";

// Utils
import { globalErrorHandler } from "./utils/response/error.response";
import { connectDB } from "./DB/connect.db";

// Load environment variables
config({ path: resolve("./config/.env.development") });

const bootstrap = async (): Promise<void> => {
  // Initialize express app
  const app: Express = express();
  const port: number | string = process.env.PORT || 5000;

  // Middleware
  app.use(
    express.json(),
    cors(),
    helmet(),
    rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      limit: 100, // limit each IP to 100 requests per windowMs
      message: "Too many requests, please try again later.",
      headers: true,
      statusCode: 429,
    })
  );

  // Connect to MongoDB
  await connectDB();

  // Routes
  app.get("/", (req: Request, res: Response) => {
    res.send(`Hello from ${process.env.APP_NAME}`);
  });

  app.use("/auth", authRouter);
  app.use("/user", userRouter);

  //   invalid route
  app.use("{/*dummy}", (req: Request, res: Response) => {
    res.status(404).json({ message: "Route not found" });
  });

  //   error handler
  app.use(globalErrorHandler);

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
};

export default bootstrap;
