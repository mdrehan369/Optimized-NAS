import { Directory, IDirectory } from "@/models/directory.model";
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
}
