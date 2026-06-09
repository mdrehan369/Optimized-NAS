import path from "node:path";

import fastifyEnv from "@fastify/env";
import cookies from "@fastify/cookie";
import fastifyMultipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";

import { envOptions, type EnvConfig } from "@/config/env.config.js";
import databasePlugin from "@/plugins/database.plugin.js";
import authPlugin from "@/plugins/auth.plugin.js";

import { healthController } from "@/modules/health/health.controller.js";
import { authController } from "@/modules/auth/auth.controller.js";
import { directoryController } from "@/modules/directory/directory.controller.js";
import { uploadController } from "@/modules/upload/upload.controller.js";
import { FastifyInstance } from "fastify";
import prometheusPlugin from "./plugins/prometheus.plugin.js";

export const buildApp = async (fastify: FastifyInstance) => {
  await fastify.register(fastifyMultipart, {
    limits: {
      fileSize: 1024 * 1024 * 1024, // 1GB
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
  await fastify.register(prometheusPlugin);

  await fastify.register(healthController, { prefix: "/api/health" });
  await fastify.register(authController, { prefix: "/api/v1/auth" });
  await fastify.register(directoryController, { prefix: "/api/v1/directory" });
  await fastify.register(uploadController, { prefix: "/api/v1/upload" });

  await fastify.ready();
};
