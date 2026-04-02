import bcrypt from "bcryptjs";

export const createHash = (str: string) => {
  return bcrypt.hashSync(str, 10);
};

export const verifyHash = (str: string, hashed: string) => {
  const hash = bcrypt.hashSync(str);
  return hash == hashed;
};
