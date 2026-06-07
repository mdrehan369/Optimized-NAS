import { FastifySchema } from "fastify";

export const CreateDirectoryPayloadSchema: FastifySchema = {
  body: {
    type: "object",
    required: ["name", "parent_directory"],
    properties: {
      name: { type: "string" },
      parent_directory: { type: "string", nullable: true },
      is_private: { type: "boolean", default: false },
    },
  },
} as const;

export const GetDirectoryContentSchema: FastifySchema = {
  params: {
    type: "object",
    required: ["directoryId"],
    properties: {
      directoryId: { type: "string" },
    },
  },
} as const;

export const GetFileSchema: FastifySchema = {
  params: {
    type: "object",
    required: ["fileId"],
    properties: {
      fileId: { type: "string" },
    },
  },
} as const;

export const GetFileIdSchema = GetFileSchema;
export const GetDirectoryIdSchema = GetDirectoryContentSchema;
