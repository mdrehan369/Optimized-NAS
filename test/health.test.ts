import { buildApp } from "@/app";
import { FastifyInstance } from "fastify";
import Fastify from "fastify";
import supertest from "supertest";

describe("Testing Health APIs", () => {
  let app: FastifyInstance;
  beforeAll(async () => {
    app = Fastify({
      logger: false,
    });
    await buildApp(app);
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  test("GET /ready api", async () => {
    await supertest(app.server).get("/api/health/ready").expect(200);
  });
});
