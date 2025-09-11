import { JwtPayload } from "jsonwebtoken";
import { IUser } from "../../DB/models/User.model";

declare module "express-serve-static-core" {
  interface Request {
    user?: IUser;
    decoded?: JwtPayload;
  }
}