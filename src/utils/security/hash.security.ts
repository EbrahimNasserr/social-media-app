import bcrypt from "bcryptjs";

const hashPassword = async (password: string , saltRounds: number = 10): Promise<string> => {
  return await bcrypt.hash(password, saltRounds);
};

const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

export { hashPassword, comparePassword };