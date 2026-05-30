import { Directory, IDirectory } from "@/models/directory.model.js";
import { File } from "@/models/file.model.js";
import { ClientSession, Types } from "mongoose";

export class DirectoryRepo {
  async createDirectory(payload: IDirectory, session?: ClientSession) {
    const createdDirectory = await Directory.insertOne(payload, {
      session: session ?? null,
    });
    return createdDirectory;
  }

  async getDirectoryById(directoryId: Types.ObjectId) {
    const directory = await Directory.findById(directoryId);
    return directory;
  }

  async getAllSubDirectories(directoryId: Types.ObjectId) {
    const subDirectories = await Directory.find({
      parent_directory: directoryId,
    });

    return subDirectories;
  }

  async getAllFiles(directoryId: Types.ObjectId) {
    const files = await File.find({
      directory: directoryId,
    });

    return files;
  }

  async getHomeSubDirectory(userId: Types.ObjectId) {
    const subdirectories = await Directory.find({
      user: userId,
      parent_directory: null,
    });

    return subdirectories;
  }

  async getAllHomeFiles(userId: Types.ObjectId) {
    const files = await File.find({
      directory: null,
      user: userId,
    });

    return files;
  }

  async getFileById(fileId: Types.ObjectId) {
    const file = await File.findById(fileId);
    return file;
  }

  async getAllSubDirectoriesAtRoot(user: Types.ObjectId) {
    const subDirectories = await Directory.find({
      parent_directory: null,
      user,
    });

    return subDirectories;
  }
}
