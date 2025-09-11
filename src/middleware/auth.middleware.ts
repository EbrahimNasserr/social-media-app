import type { Request, Response, NextFunction } from "express";
import { decodedToken, TokenTypeEnum } from "../utils/security/token";
import { BadRequestError, UnauthorizedError } from "../utils/response/error.response";
import { IUser, RoleEnum } from "../DB/models/User.model";
import { JwtPayload } from "jsonwebtoken";

export interface IAuthMiddlewareRequest extends Request {
  user: IUser;
  decoded: JwtPayload;
}

export const authMiddleware = (tokenType: TokenTypeEnum = TokenTypeEnum.Access) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.headers.authorization) {
      throw new BadRequestError("Authorization header is required" , {
          key: "authorization",
          issues: [
              {
                  message: "Authorization header is required",
                  path: ["authorization"],
              },
          ],
      });
    }
    const { authorization } = req.headers;
    const { user, decoded } = await decodedToken({ authorization: authorization as string });
    req.user = user;
    req.decoded = decoded;
    next();
  };
}

export const authorization = (accessRoles: RoleEnum[], tokenType: TokenTypeEnum = TokenTypeEnum.Access) => {
  return async (req: Request, res: Response, next: NextFunction) => {
  if (!req.headers.authorization) {
    throw new BadRequestError("Authorization header is required" , {
        key: "authorization",
        issues: [
            {
                message: "Authorization header is required",
                path: ["authorization"],
            },
        ],
    });
  }
  const { authorization } = req.headers;
  const { user, decoded } = await decodedToken({ authorization: authorization as string }, tokenType);
  if (!accessRoles.includes(user.role as RoleEnum)) {
    throw new UnauthorizedError("User is not authorized to access this resource" , {
      key: "accessRoles",
      issues: [
        {
          message: "User is not authorized to access this resource",
          path: ["role"],
        },
      ],
    });
  }
  req.user = user;
  req.decoded = decoded;
  next();
};

}