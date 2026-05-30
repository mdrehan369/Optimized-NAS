import Fastify from "fastify";
import dotenv from "dotenv";
import { type EnvConfig } from "@/config/env.config.js";
import logger from "@/config/logger.config.js";
import { buildApp } from "@/app.js";

dotenv.config();

const fastify = Fastify({
  logger,
});

const start = async () => {
  try {
    await buildApp(fastify);
    const PORT = fastify.getEnvs<EnvConfig>().PORT;
    const HOST = fastify.getEnvs<EnvConfig>().HOST;
    await fastify.listen({ port: PORT, host: HOST });
    fastify.log.info(`The Server started at ${HOST}:${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
start();
