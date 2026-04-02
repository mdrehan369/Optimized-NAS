import fastifyEnv from "@fastify/env";
import Fastify from "fastify";
import { envOptions, type EnvConfig } from "@/config/env.config.js";
import cookies from "@fastify/cookie";
import logger from "@/config/logger.config.js";
import { healthController } from "@/modules/health/health.controller.js";
import databasePlugin from "@/plugins/database.plugin.js";

const fastify = Fastify({
  logger,
});

await fastify.register(fastifyEnv, envOptions);
await fastify.register(cookies, {
  secret: fastify.getEnvs<EnvConfig>().COOKIE,
});
await fastify.register(databasePlugin);

await fastify.register(healthController, { prefix: "/health" });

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
