import { CreateDirectoryPayloadType } from "@/types/directory.types";
import { DirectoryRepo } from "./directory.repo";
import { Types } from "mongoose";
import { AuthRepo } from "../auth/auth.repo";
import { STATUS_CODE } from "@/constants/constants";
import { normalizeStr } from "@/utils/methods.utils";
import { FsManager } from "@/utils/fsManager";

export class DirectoryService {
  private directoryRepo = new DirectoryRepo();
  private fsManager = new FsManager();
  private authRepo = new AuthRepo();

  async createDirectory(
    payload: CreateDirectoryPayloadType,
    userId: Types.ObjectId,
  ) {
    const { name, parent_directory } = payload;
    const normalized_name = normalizeStr(name);

    const user = await this.authRepo.getUserById(userId);
    if (!user)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "User not found",
        data: null,
      };

    let parent_directory_exists = null;
    if (parent_directory) {
      parent_directory_exists =
        await this.directoryRepo.getDirectoryById(parent_directory);
      if (!parent_directory_exists)
        return {
          code: STATUS_CODE.NOT_FOUND,
          error: "Parent Directory not found",
          data: null,
        };

      const subDirectories =
        await this.directoryRepo.getAllSubDirectories(parent_directory);
      const directoryWithSameNameExists = subDirectories.find(
        (dir) => dir.name == normalized_name,
      );

      if (directoryWithSameNameExists)
        return {
          code: STATUS_CODE.BAD_REQUEST,
          error: "Directory with same name already exists in this directory",
          data: null,
        };
    }

    const parentPath = parent_directory_exists?.path || "";
    const path = parentPath + "/" + normalized_name;
    const createdDirectory = await this.directoryRepo.createDirectory({
      name: normalized_name,
      path,
      parent_directory,
      user: userId,
    });

    if (!createdDirectory)
      return {
        code: STATUS_CODE.INTERNAL_SERVER_ERROR,
        error: "Some error occured while creating this directory",
        data: null,
      };

    this.fsManager.createDir(path, user.username);

    return {
      code: STATUS_CODE.CREATED,
      error: null,
      data: createdDirectory,
    };
  }

  //TODO: complete this following function
  async renameDirectoryName(directoryId: Types.ObjectId, newName: string) {
    const normalized_name_name = normalizeStr(newName);

    const directory = await this.directoryRepo.getDirectoryById(directoryId);
    if (!directory)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "Directory not found",
        data: null,
      };
  }
}
