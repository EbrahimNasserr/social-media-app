import jwt, { SignOptions } from "jsonwebtoken";

const generateAccessToken = (
  userId: string | any,
  secretKey: string,
  expiresIn: string | number | undefined | any
) => {
  const options: SignOptions = { expiresIn: expiresIn };
  return jwt.sign({ userId }, secretKey, options);
};

const verifyToken = (token: string, secretKey: string) => {
  return jwt.verify(token, secretKey);
};

export { generateAccessToken, verifyToken };
