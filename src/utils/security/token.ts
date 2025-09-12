import { Secret, sign, SignOptions, verify } from "jsonwebtoken";
import UserModel, { IUser, RoleEnum } from "../../DB/models/User.model";
import { UnauthorizedError } from "../response/error.response";
import { UserRepo } from "../../DB/repo/user.rebo";
import TokenModel from "../../DB/models/Token.model";
import { TokenRepo } from "../../DB/repo/token.repo";

export enum SignatureLevelEnum {
  Bearer = "Bearer",
  System = "System",
}

export enum TokenTypeEnum {
  Access = "access",
  Refresh = "refresh",
}

export enum LogOutFlagEnum {
  All = "all",
  Only = "only",
}

const generateAccessToken = (
  userId: string | any,
  secretKey: Secret,
  expiresIn: string | number | undefined | any,
  jwtid: string
) => {
  const options: SignOptions = { expiresIn: expiresIn };
  return sign({ userId, jwtid }, secretKey, options);
};

const verifyToken = (token: string, secretKey: Secret) => {
  return verify(token, secretKey);
};

const getSignatureLevel = async (signatureLevel: SignatureLevelEnum = SignatureLevelEnum.Bearer): Promise<{ access_signature: SignatureLevelEnum, refresh_signature: SignatureLevelEnum }> => {
  let signatures: { access_signature: SignatureLevelEnum, refresh_signature: SignatureLevelEnum } = { access_signature: SignatureLevelEnum.Bearer, refresh_signature: SignatureLevelEnum.Bearer };
  switch (signatureLevel) {
    case SignatureLevelEnum.System:
      signatures.access_signature = process.env.JWT_ACCESS_SECRET_KEY_ADMIN as any;
      signatures.refresh_signature = process.env.JWT_ACCESS_SECRET_KEY_ADMIN as any;
      break;
    default:
      signatures.access_signature = process.env.JWT_ACCESS_SECRET_KEY_USER as any;
      signatures.refresh_signature = process.env.JWT_ACCESS_SECRET_KEY_USER as any;
      break;
  }
  return signatures;
}

const detectSignatureLevel = async (role: RoleEnum = RoleEnum.user): Promise<SignatureLevelEnum> => {
  let signatureLevel: SignatureLevelEnum = SignatureLevelEnum.Bearer;
  switch (role) {
    case RoleEnum.admin:
      signatureLevel = SignatureLevelEnum.System;
      break;
      default:
      signatureLevel = SignatureLevelEnum.Bearer;
      break;
  }
  return signatureLevel;
}

const createLoginCredentials = async (userId: string | any, role: RoleEnum = RoleEnum.user): Promise<{ accessToken: string, refreshToken: string }> => {
  const signatureLevel = await detectSignatureLevel(role);
  const signatures = await getSignatureLevel(signatureLevel);
  const jwtid = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  const accessToken = generateAccessToken(userId, signatures.access_signature as Secret, "1h", jwtid as string);
  const refreshToken = generateAccessToken(userId, signatures.refresh_signature as Secret, "7d" , jwtid as string);
  return { accessToken, refreshToken };
}

const decodedToken = async ({authorization}: {authorization: string} , tokenType: TokenTypeEnum = TokenTypeEnum.Access): Promise<{user: IUser, decoded: any}> => {
  const userModel = new UserRepo(UserModel);
  const [bearerKey, token] = authorization.split(" ");
  if (!bearerKey || !token) {
    throw new UnauthorizedError("Invalid token");
  }
  const signatures = await getSignatureLevel(bearerKey as SignatureLevelEnum);
  const decoded = await verifyToken(
    token,
    tokenType === TokenTypeEnum.Access
      ? signatures.access_signature as Secret
      : signatures.refresh_signature as Secret
  );

  // decoded can be string or JwtPayload; we expect JwtPayload with _id
  let userId: string | undefined;
  if (typeof decoded === "object" && decoded !== null && "_id" in decoded) {
    userId = (decoded as any)._id;
  } else if (typeof decoded === "object" && decoded !== null && "userId" in decoded) {
    userId = (decoded as any).userId;
  }

  if (!userId) {
    throw new UnauthorizedError("Invalid token");
  }

  const user = await userModel.findOne({ _id: userId });
  if (!user) {
    throw new UnauthorizedError("User not found");
  }
  return {user , decoded};
}

export const createRevokeToken = async (userId: string | any, jwtid: string, expiresIn: number): Promise<void> => {
  const tokenModel = new TokenRepo(TokenModel);
 const [result] = await tokenModel.create({ data: [{ userId, jti: jwtid, expiresIn }] }) as any;
 if (!result) {
  throw new UnauthorizedError("Failed to create revoke token");
 }
 return result;

}

export { generateAccessToken, verifyToken, detectSignatureLevel, getSignatureLevel, createLoginCredentials, decodedToken };
