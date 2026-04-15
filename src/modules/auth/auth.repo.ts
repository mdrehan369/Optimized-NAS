import { User } from "@/models/users.model.js";
import { CreateUserPayloadType } from "@/types/auth.types.js";
import { ClientSession, Types } from "mongoose";

export class AuthRepo {
  async createUser(payload: CreateUserPayloadType, session?: ClientSession) {
    const createdUser = await User.create([payload], {
      session: session ?? null,
    });
    return createdUser;
  }

  async getUserById(userId: Types.ObjectId) {
    const user = await User.findById(userId);
    return user;
  }

  async getUserByUsername(username: string) {
    const user = await User.findOne({
      username,
    });

    return user;
  }

  async getAllUsers() {
    const users = await User.find();
    return users;
  }

  async deleteUser(userId: Types.ObjectId, session?: ClientSession) {
    const deletedUser = await User.findByIdAndDelete(userId, {
      session: session ?? null,
    });
    return deletedUser;
  }
}
