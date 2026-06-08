import mongoose from "mongoose";
import dotenv from "dotenv";
import { FsManager } from "@/utils/fsManager";

dotenv.config({
  path: ".env.test",
});

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_DB_URI!);
});

afterAll(async () => {
  await mongoose.connection.close();
  const fsManager = new FsManager();
  fsManager.deleteWholeFileSystem();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;

  for (const key in collections) {
    await collections[key]?.deleteMany({});
  }
});
