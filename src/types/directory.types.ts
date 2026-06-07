import { Types } from "mongoose";

export type CreateDirectoryPayloadType = {
  parent_directory: Types.ObjectId | null;
  name: string;
  is_private: boolean;
};

export type GetAllSubdirectoriesAggregationType = {
  name: string;
  _id: Types.ObjectId;
  path: string;
  subdirectories: Array<{
    name: string;
    _id: Types.ObjectId;
    path: string;
  }>;
};
