import { getAllSubDirectoriesTreeAggregation } from "@/aggregations/directories.aggregation";
import { Directory, IDirectory } from "@/models/directory.model.js";
import { File } from "@/models/file.model.js";
import { GetAllSubdirectoriesAggregationType } from "@/types/directory.types";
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

  async deleteFile(fileId: Types.ObjectId, session?: ClientSession) {
    const deletedFile = await File.findByIdAndDelete(fileId, {
      session: session ?? null,
    });
    return deletedFile;
  }

  async deleteDirectory(directoryId: Types.ObjectId, session?: ClientSession) {
    const deletedDirectory = await Directory.findByIdAndDelete(directoryId, {
      session: session ?? null,
    });
    return deletedDirectory;
  }

  async deleteAllFilesAndDirectoriesByUser(
    userId: Types.ObjectId,
    session?: ClientSession,
  ) {
    const deletedDirectories = await Directory.deleteMany(
      {
        user: userId,
      },
      { session: session || undefined },
    );
    const deletedFiles = await File.deleteMany(
      {
        user: userId,
      },
      { session: session || undefined },
    );

    return {
      deletedFiles,
      deletedDirectories,
    };
  }

  async deleteAllFilesUnderDirectories(
    directoryIds: Types.ObjectId[],
    session?: ClientSession,
  ) {
    const deletedFiles = await File.deleteMany(
      {
        directory: {
          $in: directoryIds,
        },
      },
      { session: session ?? undefined },
    );

    return deletedFiles;
  }

  async deleteMultipleDirectories(
    directoryIds: Types.ObjectId[],
    session?: ClientSession,
  ) {
    const deletedDirectories = await Directory.deleteMany(
      {
        _id: {
          $in: directoryIds,
        },
      },
      { session: session ?? undefined },
    );

    return deletedDirectories;
  }

  async getAllSubdirectoriesTree(directoryId: Types.ObjectId) {
    const pipeline = getAllSubDirectoriesTreeAggregation(directoryId);
    const data =
      await Directory.aggregate<GetAllSubdirectoriesAggregationType>(pipeline);
    return data;
  }
}
