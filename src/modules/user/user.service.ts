import { Request, Response } from "express";
import { ILogOut } from "./user.dto";
import { createLoginCredentials, createRevokeToken, LogOutFlagEnum } from "../../utils/security/token";
import { IUser } from "../../DB/models/User.model";
import { UserRepo } from "../../DB/repo/user.rebo";
import UserModel from "../../DB/models/User.model";
import TokenModel from "../../DB/models/Token.model";
import { TokenRepo } from "../../DB/repo/token.repo";

class UserService {
  private userModel = new UserRepo(UserModel);
  private tokenModel = new TokenRepo(TokenModel);
  constructor() {}

  profile = async (req: Request, res: Response): Promise<Response> => {
    return res.status(200).json({
      message: "User profile fetched successfully",
      data: {
        user: req.user,
        decoded: req.decoded,
      },
    });
  };

  logOut = async (req: Request, res: Response): Promise<Response> => {
    const { flag }: ILogOut = req.body;
    const update: Partial<IUser> = {};
    let statusCode = 200;
    switch (flag) {
      case LogOutFlagEnum.All:
        update.changeCredentialsTime = new Date();
        break;

      default:
        console.log("req.decoded structure:", req.decoded);
        console.log("userId:", req.decoded?.userId);
        console.log("jwtid:", req.decoded?.jwtid);
        console.log("exp:", req.decoded?.exp);

        await this.tokenModel.create({
          data: [
            {
              userId: req.decoded?.userId,
              jti: req.decoded?.jwtid as string,
              expiresIn: req.decoded?.exp as number,
            },
          ],
        });
        statusCode = 201;
        break;
    }
    await this.userModel.updateOne({ _id: req.decoded?.userId }, update, {
      new: true,
    });
    return res
      .status(statusCode)
      .json({ message: "User logged out successfully" });
  };

  refreshToken = async (req: Request, res: Response): Promise<Response> => {
    const credentials = await createLoginCredentials(req.decoded?.userId);
    await createRevokeToken(req.decoded?.userId, req.decoded?.jwtid as string, req.decoded?.exp as number);
    return res.status(200).json({
      message: "Token refreshed successfully",
      data: {
        accessToken: credentials.accessToken,
        refreshToken: credentials.refreshToken,
      },
    });
  };
}

export default new UserService();
