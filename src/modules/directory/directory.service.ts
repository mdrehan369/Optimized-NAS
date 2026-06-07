import { CreateDirectoryPayloadType } from "@/types/directory.types.js";
import { DirectoryRepo } from "@/modules/directory/directory.repo.js";
import { Types } from "mongoose";
import { AuthRepo } from "@/modules/auth/auth.repo.js";
import { STATUS_CODE } from "@/constants/constants.js";
import { normalizeStr } from "@/utils/methods.utils.js";
import { FsManager } from "@/utils/fsManager.js";
import mTxHandler from "@/utils/sessionHandler";

export class DirectoryService {
  private directoryRepo = new DirectoryRepo();
  private fsManager = new FsManager();
  private authRepo = new AuthRepo();

  async createDirectory(
    payload: CreateDirectoryPayloadType,
    userId: Types.ObjectId,
  ) {
    const { name, parent_directory, is_private } = payload;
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
    } else {
      const subDirectories =
        await this.directoryRepo.getAllSubDirectoriesAtRoot(userId);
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
      is_private,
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

  async getContentsOfDirectoryService(
    directoryId: Types.ObjectId,
    userId: Types.ObjectId,
  ) {
    const directory = await this.directoryRepo.getDirectoryById(directoryId);
    if (!directory)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "Directory not found",
        data: null,
      };

    if (directory.is_private && directory.user.toString() !== userId.toString())
      return {
        code: STATUS_CODE.UNAUTHORIZED,
        error: "User is not authorized to access this directory!",
        data: null,
      };

    const subDirectories =
      await this.directoryRepo.getAllSubDirectories(directoryId);
    const files = await this.directoryRepo.getAllFiles(directoryId);

    return {
      code: STATUS_CODE.SUCCESS,
      error: null,
      data: {
        files,
        subDirectories,
      },
    };
  }

  async getHomeDirectoryService(userId: Types.ObjectId) {
    const user = await this.authRepo.getUserById(userId);
    if (!user)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "User not found",
        data: null,
      };

    const subDirectories = await this.directoryRepo.getHomeSubDirectory(userId);
    const files = await this.directoryRepo.getAllHomeFiles(userId);

    return {
      code: STATUS_CODE.SUCCESS,
      error: null,
      data: {
        files,
        subDirectories,
      },
    };
  }

  async getFileByIdService(fileId: Types.ObjectId) {
    const file = await this.directoryRepo.getFileById(fileId);
    if (!file)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "File not found",
        data: null,
      };

    const user = await this.authRepo.getUserById(file.user);
    if (!user)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "User not found!",
        data: null,
      };

    return {
      code: STATUS_CODE.SUCCESS,
      error: null,
      data: { file, user },
    };
  }

  async deleteFileByIdService(fileId: Types.ObjectId, userId: Types.ObjectId) {
    return mTxHandler(async (session) => {
      const file = await this.directoryRepo.getFileById(fileId);
      if (!file)
        return {
          code: STATUS_CODE.NOT_FOUND,
          error: "File not found!",
          data: null,
        };

      if (file.user.toString() != userId.toString())
        return {
          code: STATUS_CODE.UNAUTHORIZED,
          error: "This file does not belongs to this user",
          data: null,
        };

      await this.directoryRepo.deleteFile(fileId, session);

      this.fsManager.deleteFile(file.path);

      return {
        code: STATUS_CODE.NO_CONTENT,
        error: null,
        data: "File deleted successfully!",
      };
    });
  }

  async deleteDirectoryByIdService(
    directoryId: Types.ObjectId,
    userId: Types.ObjectId,
  ) {
    return mTxHandler(async (session) => {
      const directory = await this.directoryRepo.getDirectoryById(directoryId);
      if (!directory)
        return {
          code: STATUS_CODE.NOT_FOUND,
          error: "Directory not found!",
          data: null,
        };

      if (directory.user.toString() != userId.toString())
        return {
          code: STATUS_CODE.UNAUTHORIZED,
          error: "This file does not belongs to this user",
          data: null,
        };

      const user = await this.authRepo.getUserById(userId);
      if (!user)
        return {
          code: STATUS_CODE.NOT_FOUND,
          error: "User not found!",
          data: null,
        };

      const subdirectoriesData =
        await this.directoryRepo.getAllSubdirectoriesTree(directoryId);
      const subdirectories =
        subdirectoriesData[0]?.subdirectories.map((dt) => dt._id) || [];

      await this.directoryRepo.deleteAllFilesUnderDirectories(
        [...subdirectories, directoryId],
        session,
      );
      await this.directoryRepo.deleteMultipleDirectories(
        subdirectories,
        session,
      );
      await this.directoryRepo.deleteDirectory(directoryId, session);

      this.fsManager.deleteDirectory(directory.path, user.username);

      return {
        code: STATUS_CODE.NO_CONTENT,
        error: null,
        data: "Directory deleted successfully!",
      };
    });
  }
}
