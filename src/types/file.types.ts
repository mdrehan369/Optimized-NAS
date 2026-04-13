import { Types } from "mongoose";

export type CreateFilePayloadType = {
  name: string;
  path: string;
  size: number;
  mimeType: string;

  directory?: Types.ObjectId | null;
};
