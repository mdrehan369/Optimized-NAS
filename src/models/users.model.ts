import { DB_COLLECTIONS, DB_TABLES } from "@/constants/database.constants.js";
import { Document, Model, model, Schema } from "mongoose";
import { createHash } from "@/utils/methods.utils.js";
import { signToken } from "@/utils/jwt.utils.js";

export interface IUser extends Document {
  name: string;
  username: string;
  password: string;
}

export interface IUserMethods {
  generateToken(): string;
}

export type UserModel = Model<IUser, {}, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true, collection: DB_COLLECTIONS.USER },
);

userSchema.pre("save", function () {
  if (this.isModified("password")) this.password = createHash(this.password);
});

userSchema.method("generateToken", function () {
  const accessToken = signToken({ _id: this._id, username: this.username });
  return accessToken;
});

export const User = model<IUser, UserModel>(DB_TABLES.USER, userSchema);
