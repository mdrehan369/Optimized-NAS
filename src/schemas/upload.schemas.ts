import { FastifySchema } from "fastify";

export const CreateFilePayloadSchema: FastifySchema = {
  body: {
    type: "object",
    required: [],
    properties: {
      directoryId: { type: "string" },
    },
  },
} as const;
