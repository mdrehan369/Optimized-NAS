import { FastifyPluginCallback, FastifyReply, FastifyRequest } from "fastify";

export const healthController: FastifyPluginCallback = (
  instance,
  opts,
  done,
) => {
  instance.get("/ready", async (req: FastifyRequest, reply: FastifyReply) => {
    return reply.send({
      success: true,
      message: "Backend is ready!",
    });
  });

  done();
};
