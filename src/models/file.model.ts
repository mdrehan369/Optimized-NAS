import { DB_COLLECTIONS, DB_TABLES } from "@/constants/database.constants";
import { model, Schema, Types } from "mongoose";

export interface IFile {
  name: string;
  path: string;
  size: number;
  mimeType: string;

  directory: Types.ObjectId | null;
}

const fileSchema = new Schema<IFile>(
  {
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
      required: false,
    },
  },
  { collection: DB_COLLECTIONS.FILE, timestamps: true },
);

export const File = model<IFile>(DB_TABLES.FILE, fileSchema);
