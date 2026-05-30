import bcrypt from "bcryptjs";

export const createHash = (str: string) => {
  return bcrypt.hashSync(str, 10);
};

export const verifyHash = (str: string, hashed: string) => {
  return bcrypt.compareSync(str, hashed);
};

export const normalizeStr = (str: string) => {
  return str.trim().replaceAll(" ", "_").toLowerCase();
};
