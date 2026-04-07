import jwt from "jsonwebtoken";
import { Types } from "mongoose";

export interface IJwtPayload extends jwt.JwtPayload {
  _id: Types.ObjectId;
  username: string;
}

export const signToken = (payload: IJwtPayload) => {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "1d" });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET!);
};
