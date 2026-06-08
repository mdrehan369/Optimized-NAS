import { User } from "@/models/users.model";
import { FastifyInstance } from "fastify";
import { buildApp } from "@/app";
import Fastify from "fastify";
import request from "supertest";
import { STATUS_CODE } from "@/constants/constants";
import { File } from "@/models/file.model";
import { FsManager } from "@/utils/fsManager";
import { pipeline } from "node:stream/promises";
import { createWriteStream } from "node:fs";
import path from "node:path";
import { File as NativeFile } from "node:buffer";

describe("File APIs", () => {
  let token: string;
  let userId: string;
  let app: FastifyInstance;

  beforeAll(async () => {
    app = Fastify({ logger: false });
    await buildApp(app);
    const fsManager = new FsManager();
    fsManager.createDir("", "flash");
  });

  afterAll(async () => {
    await app.close();
  });
  beforeEach(async () => {
    const user = await User.create({
      name: "flash",
      username: "flash",
      password: "password123",
    });

    token = user.generateToken();
    userId = user._id.toString();
  });

  it("should get file by id", async () => {
    const file = await File.create({
      user: userId,
      name: "test.txt",
      path: "/test.txt",
      size: 100,
      mimeType: "text/plain",
    });

    const filePath = path.join(
      process.cwd(),
      "tmp",
      "storage",
      "flash",
      file.name,
    );
    const myFile = new NativeFile(["Hello, world!"], "test.txt", {
      type: "text/plain",
    });
    await pipeline(myFile.stream(), createWriteStream(filePath));

    const response = await request(app.server)
      .get(`/api/v1/upload/${file._id.toString()}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.headers["content-disposition"]).toBe(
      'attachment; filename="test.txt"',
    );
  });

  it("should delete file", async () => {
    const file = await File.create({
      user: userId,
      name: "delete.txt",
      path: "/delete.txt",
      size: 100,
      mimeType: "text/plain",
    });

    const filePath = path.join(
      process.cwd(),
      "tmp",
      "storage",
      "flash",
      file.name,
    );
    const myFile = new NativeFile(["Hello, world!"], "delete.txt", {
      type: "text/plain",
    });
    await pipeline(myFile.stream(), createWriteStream(filePath));
    const response = await request(app.server)
      .delete(`/api/v1/upload/${file._id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(STATUS_CODE.NO_CONTENT);

    const deleted = await File.findById(file._id);

    expect(deleted).toBeNull();
  });
});
