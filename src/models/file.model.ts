import { DB_COLLECTIONS, DB_TABLES } from "@/constants/database.constants.js";
import { model, Schema, Types } from "mongoose";

export interface IFile {
  user: Types.ObjectId;
  name: string;
  path: string;
  size: number;
  mimeType: string;

  directory: Types.ObjectId | null;
}

const fileSchema = new Schema<IFile>(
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
    path: {
      type: String,
      trim: true,
      required: true,
    },
    size: {
      type: Number,
      min: 0,
    },
    mimeType: {
      type: String,
      trim: true,
      required: true,
    },
    directory: {
      type: Schema.Types.ObjectId,
      ref: DB_TABLES.DIRECTORY,
      required: false,
    },
  },
  { collection: DB_COLLECTIONS.FILE, timestamps: true },
);

export const File = model<IFile>(DB_TABLES.FILE, fileSchema);
