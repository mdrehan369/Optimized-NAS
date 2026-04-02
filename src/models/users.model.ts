import { DB_COLLECTIONS, DB_TABLES } from "@/constants/database.constants";
import { model, Schema } from "mongoose";
import bcryptjs from "bcryptjs";
import { createHash } from "@/utils/methods.utils";

export interface IUser {
  name: string;
  username: string;
  phone_number: string;
  password: string;
}

const userSchema = new Schema<IUser>(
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
    phone_number: {
      type: String,
      required: true,
      trim: true,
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

export const User = model<IUser>(DB_TABLES.USER, userSchema);
