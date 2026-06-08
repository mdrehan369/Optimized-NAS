import { Types } from "mongoose";
import { UploadRepo } from "@/modules/upload/upload.repo.js";
import { FsManager } from "@/utils/fsManager.js";
import { DirectoryRepo } from "@/modules/directory/directory.repo.js";
import { AuthRepo } from "@/modules/auth/auth.repo.js";
import { STATUS_CODE } from "@/constants/constants.js";
import { pipeline } from "stream/promises";
import { createReadStream, createWriteStream } from "fs";
import { FastifyRequest } from "fastify";
import path from "path";
import mTxHandler from "@/utils/sessionHandler.js";

export class UploadService {
  private uploadRepo = new UploadRepo();
  private directoryRepo = new DirectoryRepo();
  private fsManager = new FsManager();
  private authRepo = new AuthRepo();

  async createFile(userId: Types.ObjectId, req: FastifyRequest) {
    const user = await this.authRepo.getUserById(userId);
    if (!user)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "User not found",
        data: null,
      };

    let file = null;
    let directoryId = "" as any;
    let directory = "";

    for await (const part of req.parts()) {
      if (part.type === "file") {
        file = part;
        await pipeline(
          file.file,
          createWriteStream(
            path.join(
              process.cwd(),
              "tmp",
              `${user.username}-${file.filename}`,
            ),
          ),
        );
      } else if (part.fieldname === "directoryId" && part.type === "field")
        directoryId = part.value as any;
    }

    if (!file)
      return {
        code: STATUS_CODE.NOT_FOUND,
        error: "File not found!",
        data: null,
      };

    const { filename } = file;

    if (directoryId) {
      const directoryObject =
        await this.directoryRepo.getDirectoryById(directoryId);
      directory = directoryObject?.path || "";
    }
    if (this.fsManager.checkFileExist(directory, filename, user.username))
      return {
        code: STATUS_CODE.CONFLICT,
        error: "File already exists",
        data: null,
      };

    const filePath = this.fsManager.getPath(directory, filename, user.username);
    await pipeline(
      createReadStream(
        path.join(process.cwd(), "tmp", `${user.username}-${file.filename}`),
      ),
      createWriteStream(filePath),
    );

    this.fsManager.deleteFile(
      path.join(process.cwd(), "tmp", `${user.username}-${file.filename}`),
    );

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

  async getFileById(fileId: Types.ObjectId) {
    const file = await this.uploadRepo.getFileById(fileId);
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
  async deleteFile(userId: Types.ObjectId, fileId: Types.ObjectId) {
    return mTxHandler(async (session) => {
      const user = await this.authRepo.getUserById(userId);
      if (!user)
        return {
          code: STATUS_CODE.NOT_FOUND,
          error: "User not found!",
          data: null,
        };

      const file = await this.uploadRepo.getFileById(fileId);
      if (!file)
        return {
          code: STATUS_CODE.NOT_FOUND,
          error: "File not found!",
          data: null,
        };

      if (file.user.toString() != userId.toString())
        return {
          code: STATUS_CODE.UNAUTHORIZED,
          error: "This file does not belong to this user!",
          data: null,
        };

      await this.directoryRepo.deleteFile(fileId, session);
      this.fsManager.deleteFileInStorage(file.path.toString(), user.username);

      return {
        code: STATUS_CODE.NO_CONTENT,
        error: null,
        data: null,
      };
    });
  }
}
