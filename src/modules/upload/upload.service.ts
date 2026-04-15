import { Types } from "mongoose";
import { UploadRepo } from "./upload.repo.js";
import { MultipartFile } from "@fastify/multipart";
import { FsManager } from "@/utils/fsManager.js";
import { DirectoryRepo } from "../directory/directory.repo.js";
import { AuthRepo } from "../auth/auth.repo.js";
import { STATUS_CODE } from "@/constants/constants.js";
import { pipeline } from "stream/promises";
import { createWriteStream } from "fs";

export class UploadService {
  private uploadRepo = new UploadRepo();
  private directoryRepo = new DirectoryRepo();
  private fsManager = new FsManager();
  private authRepo = new AuthRepo();

  async createFile(
    userId: Types.ObjectId,
    file: MultipartFile,
    directoryId?: Types.ObjectId,
  ) {
    const { filename } = file;
    const user = await this.authRepo.getUserById(userId);
    if (!user)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "User not found",
        data: null,
      };

    let directory = "";
    if (directoryId) {
      const directoryObject =
        await this.directoryRepo.getDirectoryById(directoryId);
      directory = directoryObject?.path || "";
    }
    if (this.fsManager.checkFileExist(directory, filename, user.username))
      return {
        code: STATUS_CODE.BAD_REQUEST,
        error: "File already exists",
        data: null,
      };

    const path = this.fsManager.getPath(directory, filename, user.username);
    await pipeline(file.file, createWriteStream(path));

    const createdFile = await this.uploadRepo.createFile({
      user: userId,
      path: directory + "/" + file.filename,
      directory: directoryId || null,
      name: filename,
      size: file.file.bytesRead,
      mimeType: file.mimetype,
    });

    return {
      code: STATUS_CODE.CREATED,
      error: null,
      data: createdFile,
    };
  }
}
