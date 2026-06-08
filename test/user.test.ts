import request from "supertest";

import { buildApp } from "@/app.js";
import { User } from "@/models/users.model.js";
import { verifyHash } from "@/utils/methods.utils.js";
import Fastify, { FastifyInstance } from "fastify";
import { STATUS_CODE } from "@/constants/constants.js";

describe("User Tests", () => {
  let app: FastifyInstance;
  beforeAll(async () => {
    app = Fastify({ logger: false });
    await buildApp(app);
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  describe("User Model", () => {
    it("should create a user", async () => {
      const user = await User.create({
        name: "bruce",
        username: "bruce",
        password: "password123",
      });

      expect(user._id).toBeDefined();
      expect(user.name).toBe("bruce");
      expect(user.username).toBe("bruce");
    });

    it("should lowercase username", async () => {
      const user = await User.create({
        name: "bruce",
        username: "bruce",
        password: "password123",
      });

      expect(user.username).toBe("bruce");
    });

    it("should hash password before save", async () => {
      const rawPassword = "password123";

      const user = await User.create({
        name: "bruce",
        username: "bruce",
        password: rawPassword,
      });

      expect(user.password).not.toBe(rawPassword);
      expect(verifyHash(rawPassword, user.password)).toBe(true);
    });

    it("should generate jwt token", async () => {
      const user = await User.create({
        name: "bruce",
        username: "bruce",
        password: "password123",
      });

      const token = user.generateToken();

      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
    });

    it("should reject duplicate username", async () => {
      await User.create({
        name: "User One",
        username: "bruce",
        password: "password123",
      });

      await expect(
        User.create({
          name: "User Two",
          username: "bruce",
          password: "password123",
        }),
      ).rejects.toThrow();
    });
  });

  describe("Auth APIs", () => {
    it("should register user", async () => {
      const response = await request(app.server).post("/api/v1/auth").send({
        name: "bruce",
        username: "bruce",
        password: "password123",
      });

      expect(response.status).toBe(STATUS_CODE.CREATED);

      expect(response.body.success).toBe(true);
    });

    it("should reject duplicate username registration", async () => {
      await User.create({
        name: "bruce",
        username: "bruce",
        password: "password123",
      });

      const response = await request(app.server).post("/api/v1/auth").send({
        name: "bruce",
        username: "bruce",
        password: "password123",
      });

      expect(response.status).toBe(STATUS_CODE.CONFLICT);
    });

    it("should reject invalid register payload", async () => {
      const response = await request(app.server).post("/api/v1/auth").send({
        name: "bruce",
      });

      expect(response.status).toBe(STATUS_CODE.BAD_REQUEST);
    });

    it("should login successfully", async () => {
      await User.create({
        name: "bruce",
        username: "bruce",
        password: "password123",
      });

      const response = await request(app.server)
        .post("/api/v1/auth/login")
        .send({
          username: "bruce",
          password: "password123",
        });

      expect(response.status).toBe(STATUS_CODE.SUCCESS);

      expect(response.body.data.token).toBeDefined();
    });

    it("should reject wrong password", async () => {
      await User.create({
        name: "bruce",
        username: "bruce",
        password: "password123",
      });

      const response = await request(app.server)
        .post("/api/v1/auth/login")
        .send({
          username: "bruce",
          password: "wrong-password",
        });

      expect(response.status).toBe(STATUS_CODE.BAD_REQUEST);
    });

    it("should reject non-existing user", async () => {
      const response = await request(app.server)
        .post("/api/v1/auth/login")
        .send({
          username: "unknown",
          password: "password123",
        });

      expect(response.status).toBe(STATUS_CODE.NOT_FOUND);
    });

    it("should login user with token", async () => {
      await User.create({
        username: "bruce",
        password: "pass1234",
        name: "Bruce",
      });

      const response = await request(app.server)
        .post("/api/v1/auth/login")
        .send({ username: "bruce", password: "pass1234" });
      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(response.body.data.token).toBeDefined();
    });

    it("should return all users", async () => {
      await User.create([
        { username: "bruce", password: "pass1234", name: "Bruce" },
        { username: "clark", password: "pass1234", name: "Clark" },
        { username: "diana", password: "pass1234", name: "Diana" },
      ]);

      const response = await request(app.server).get("/api/v1/auth").send();
      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(response.body.data.length).toBe(3);
    });

    it("should return logged in user info", async () => {
      const user = await User.create({
        username: "bruce",
        password: "pass1234",
        name: "Bruce",
      });

      const token = user.generateToken();

      const response = await request(app.server)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${token}`)
        .send();

      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(response.body.data.user.username).toBe("bruce");
    });
  });
});
