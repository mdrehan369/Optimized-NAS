import { File } from "@/models/file.model.js";
import { CreateFilePayloadType } from "@/types/file.types.js";
import { ClientSession } from "mongoose";

export class UploadRepo {
  async createFile(payload: CreateFilePayloadType, session?: ClientSession) {
    const createdFile = await File.insertOne(payload, {
      session: session ?? null,
    });

    return createdFile;
  }
}
