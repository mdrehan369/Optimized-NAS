import { File } from "@/models/file.model.js";
import { CreateFilePayloadType } from "@/types/file.types.js";
import { ClientSession, Types } from "mongoose";

export class UploadRepo {
  async createFile(payload: CreateFilePayloadType, session?: ClientSession) {
    const createdFile = await File.insertOne(payload, {
      session: session ?? null,
    });

    return createdFile;
  }

  async getFileById(fileId: Types.ObjectId) {
    const file = await File.findById(fileId);
    return file;
  }
}
