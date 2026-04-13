import { FastifySchema } from "fastify";

export const CreateDirectoryPayloadSchema: FastifySchema = {
  body: {
    type: "object",
    required: ["name", "parent_directory"],
    properties: {
      name: { type: "string" },
      parent_directory: { type: "string", nullable: true },
    },
  },
} as const;
