import Fastify from "fastify";
import dotenv from "dotenv";
import path from "node:path";

import fastifyEnv from "@fastify/env";
import cookies from "@fastify/cookie";
import fastifyMultipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";

import { envOptions, type EnvConfig } from "@/config/env.config.js";
import logger from "@/config/logger.config.js";
import databasePlugin from "@/plugins/database.plugin.js";
import authPlugin from "./plugins/auth.plugin.js";

import { healthController } from "@/modules/health/health.controller.js";
import { authController } from "./modules/auth/auth.controller.js";
import { directoryController } from "./modules/directory/directory.controller.js";
import { uploadController } from "./modules/upload/upload.controller.js";

dotenv.config();

const fastify = Fastify({
  logger,
});

await fastify.register(fastifyMultipart, {
  limits: {
    fileSize: 100 * 1024 * 1024, // 10MB
  },
});
await fastify.register(fastifyEnv, envOptions);
await fastify.register(cookies, {
  secret: fastify.getEnvs<EnvConfig>().COOKIE,
});
await fastify.register(fastifyStatic, {
  root: path.join(process.cwd(), "storage"),
});

await fastify.register(databasePlugin);
await fastify.register(authPlugin);

await fastify.register(healthController, { prefix: "/health" });
await fastify.register(authController, { prefix: "/api/v1/auth" });
await fastify.register(directoryController, { prefix: "/api/v1/directory" });
await fastify.register(uploadController, { prefix: "/api/v1/upload" });

const start = async () => {
  try {
    await fastify.listen({ port: 5000 });
    const PORT = fastify.getEnvs<EnvConfig>().PORT;
    const HOST = fastify.getEnvs<EnvConfig>().HOST;
    fastify.log.info(`Server started at ${HOST}:${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
start();
