import {
  CreateUserPayloadType,
  LoginUserPayloadType,
} from "@/types/auth.types.js";
import { AuthRepo } from "@/modules/auth/auth.repo.js";
import { STATUS_CODE } from "@/constants/constants.js";
import { Types } from "mongoose";
import { verifyHash } from "@/utils/methods.utils.js";
import mTxHandler from "@/utils/sessionHandler";
import { DirectoryRepo } from "../directory/directory.repo";
import { FsManager } from "@/utils/fsManager";
import path from "node:path";

export class AuthService {
  private authRepo: AuthRepo;
  private directoryRepo: DirectoryRepo;
  private fsManager: FsManager;

  constructor() {
    this.authRepo = new AuthRepo();
    this.directoryRepo = new DirectoryRepo();
    this.fsManager = new FsManager();
  }

  async createUser(payload: CreateUserPayloadType) {
    const { username } = payload;

    const doesUserExists = await this.authRepo.getUserByUsername(username);
    if (doesUserExists)
      return {
        code: STATUS_CODE.BAD_REQUEST,
        error: "User with this username already exists",
        data: null,
      };

    const createdUser = await this.authRepo.createUser(payload);
    if (!createdUser[0])
      return {
        code: STATUS_CODE.INTERNAL_SERVER_ERROR,
        error: "Some error occured while creating user",
        data: null,
      };
    const token = createdUser[0].generateToken();

    return {
      code: STATUS_CODE.CREATED,
      error: null,
      data: { token, user: createdUser },
    };
  }

  async getAllUsers() {
    const users = await this.authRepo.getAllUsers();
    return {
      code: STATUS_CODE.SUCCESS,
      error: null,
      data: users,
    };
  }

  async deleteUser(userId: Types.ObjectId) {
    return mTxHandler(async (session) => {
      const user = await this.authRepo.getUserById(userId);
      if (!user)
        return {
          code: STATUS_CODE.NOT_FOUND,
          data: null,
          error: "User not found",
        };

      await this.directoryRepo.deleteAllFilesAndDirectoriesByUser(
        userId,
        session,
      );
      this.fsManager.deleteRootDirectory(user.username);
      const deletedUser = await this.authRepo.deleteUser(userId, session);
      if (!deletedUser)
        return {
          code: STATUS_CODE.INTERNAL_SERVER_ERROR,
          error: "Some error occured while deleting user",
          data: null,
        };

      return {
        code: STATUS_CODE.NO_CONTENT,
        error: null,
        data: null,
      };
    });
  }

  async loginUser(payload: LoginUserPayloadType) {
    const { username, password } = payload;

    const user = await this.authRepo.getUserByUsername(username);
    if (!user)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "No user found",
        data: null,
      };

    if (!verifyHash(password, user.password))
      return {
        code: STATUS_CODE.BAD_REQUEST,
        error: "Invalid password",
        data: null,
      };

    const token = user.generateToken();

    return {
      code: STATUS_CODE.SUCCESS,
      error: null,
      data: { user, token },
    };
  }
}
