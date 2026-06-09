import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { collectDefaultMetrics, register } from "prom-client";
import fp from "fastify-plugin";

const prometheusPlugin: FastifyPluginAsync = async (fastify, _opts) => {
  collectDefaultMetrics({ register });

  fastify.get("/metrics", async (_: FastifyRequest, reply: FastifyReply) => {
    try {
      const metrics = await register.metrics();
      reply.header("Content-Type", register.contentType).send(metrics);
    } catch (err) {
      reply.status(500).send(err);
    }
  });
};

export default fp(prometheusPlugin);
