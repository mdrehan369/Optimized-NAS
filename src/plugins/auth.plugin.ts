import { EnvConfig } from "@/config/env.config.js";
import { IUser, User } from "@/models/users.model.js";
import { IJwtPayload } from "@/utils/jwt.utils.js";
import { FastifyReply, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import jwt from "jsonwebtoken";

export default fp(async (fastify, _opts) => {
  fastify.decorate("user", null);
  fastify.addHook(
    "onRequest",
    async (req: FastifyRequest, _reply: FastifyReply) => {
      try {
        const token = req.headers.authorization?.slice(7);
        if (token) {
          const decodedToken = jwt.verify(
            token,
            fastify.getEnvs<EnvConfig>().JWT_SECRET,
          ) as IJwtPayload;
          if (decodedToken) {
            const user = await User.findById(decodedToken._id);
            fastify.user = user;
            console.log(`Authenticated user ${decodedToken.username}`);
          }
        } else fastify.user = null;
      } catch (error) {
        console.error("Error verifying JWT:", error);
        fastify.user = null;
      }
    },
  );
});

declare module "fastify" {
  interface FastifyInstance {
    user: IUser | null;
  }
}
