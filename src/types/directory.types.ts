import { Types } from "mongoose";

export type CreateDirectoryPayloadType = {
  parent_directory: Types.ObjectId | null;
  name: string;
  is_private: boolean;
};
