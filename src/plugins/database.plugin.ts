import fp from "fastify-plugin";
import mongoose, { Mongoose } from "mongoose";
import { FastifyPluginAsync } from "fastify";
import { EnvConfig } from "@/config/env.config.js";

const mongoosePlugin: FastifyPluginAsync = async (fastify, options) => {
  try {
    const connection = await mongoose.connect(
      fastify.getEnvs<EnvConfig>().MONGO_DB_URI,
    );

    fastify.decorate("db", {
      connection,
      models: mongoose.models,
    });

    fastify.addHook("onClose", async () => {
      await mongoose.connection.close();
      fastify.log.info("MongoDB connection closed");
    });

    fastify.log.info("MongoDB connected successfully");
  } catch (error: any) {
    fastify.log.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

declare module "fastify" {
  interface FastifyInstance {
    db: {
      connection: Mongoose;
      models: any;
    };
  }
}

export default fp(mongoosePlugin);
