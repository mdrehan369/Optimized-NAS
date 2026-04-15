import { DB_COLLECTIONS, DB_TABLES } from "@/constants/database.constants.js";
import { Schema, Types, model } from "mongoose";

export interface IDirectory {
  user: Types.ObjectId;
  name: string;
  parent_directory: Types.ObjectId | null;
  path: string;
  is_private: boolean;
}

export const directorySchema = new Schema<IDirectory>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: DB_TABLES.USER,
      required: true,
    },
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
    is_private: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true, collection: DB_COLLECTIONS.DIRECTORY },
);

export const Directory = model<IDirectory>(
  DB_TABLES.DIRECTORY,
  directorySchema,
);
