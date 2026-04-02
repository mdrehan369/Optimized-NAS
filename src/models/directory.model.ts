import { DB_COLLECTIONS, DB_TABLES } from "@/constants/database.constants";
import { Schema, Types, model } from "mongoose";

export interface IDirectory {
  name: string;
  parent_directory: Types.ObjectId | null;
  path: string;
}

export const directorySchema = new Schema<IDirectory>(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    parent_directory: {
      type: Schema.Types.ObjectId,
    },
    path: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true, collection: DB_COLLECTIONS.DIRECTORY },
);

export const Directory = model<IDirectory>(
  DB_TABLES.DIRECTORY,
  directorySchema,
);
