import { IUser, IUserMethods, User } from "@/models/users.model";
import { FastifyInstance } from "fastify";
import { buildApp } from "@/app";
import Fastify from "fastify";
import request from "supertest";
import { Directory } from "@/models/directory.model";
import { STATUS_CODE } from "@/constants/constants";

describe("Directory APIs", () => {
  let token: string;
  let app: FastifyInstance;
  let user: IUser & IUserMethods;

  beforeAll(async () => {
    app = Fastify({ logger: false });
    await buildApp(app);
  });

  afterAll(async () => {
    await app.close();
  });
  beforeEach(async () => {
    user = await User.create({
      name: "clark",
      username: "clark",
      password: "password123",
    });

    token = user.generateToken();
  });

  it("should create a directory", async () => {
    const response = await request(app.server)
      .post("/api/v1/directory")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Documents",
        parent_directory: null,
      });

    expect(response.status).toBe(STATUS_CODE.CREATED);

    const directory = await Directory.findById(response.body.data._id);

    expect(directory).not.toBeNull();
  });

  it("should fetch home directory", async () => {
    const response = await request(app.server)
      .get("/api/v1/directory/home")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(STATUS_CODE.SUCCESS);
  });

  it("should fetch directory contents", async () => {
    const directory = await Directory.create({
      user: user._id,
      name: "Documents",
      path: "/Documents",
    });

    const response = await request(app.server)
      .get(`/api/v1/directory/${directory._id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(STATUS_CODE.SUCCESS);
  });

  it("should delete a directory", async () => {
    const directory = await Directory.create({
      user: user._id,
      name: "Temp",
      path: "/Temp",
    });

    const response = await request(app.server)
      .delete(`/api/v1/directory/${directory._id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(STATUS_CODE.NO_CONTENT);

    const deleted = await Directory.findById(directory._id);

    expect(deleted).toBeNull();
  });
});
