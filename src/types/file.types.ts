import { Types } from "mongoose";

export type CreateFilePayloadType = {
  user: Types.ObjectId;
  name: string;
  path: string;
  size: number;
  mimeType: string;

  directory?: Types.ObjectId | null;
};
