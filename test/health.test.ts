import { buildApp } from "@/app";
import Fastify, { FastifyInstance } from "fastify";
import supertest from "supertest";

describe("Testing Health APIs", () => {
  let app: FastifyInstance;
  beforeAll(async () => {
    app = Fastify();
    await buildApp(app);
  });

  test("GET /ready api", async () => {
    await supertest(app.server).get("/api/health/ready").expect(200);
  });

  afterAll(async () => {
    await app.close();
  });
});
