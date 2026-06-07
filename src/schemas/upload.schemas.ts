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

export const GetFileId: FastifySchema = {
  params: {
    type: "object",
    required: ["fileId"],
    properties: {
      fileId: { type: "string" },
    },
  },
} as const;
