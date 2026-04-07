import { FastifySchema } from "fastify";

export const CreateUserPayloadSchema: FastifySchema = {
  body: {
    type: "object",
    required: ["name", "username", "password"],
    properties: {
      name: { type: "string" },
      username: { type: "string" },
      password: { type: "string" },
    },
  },
} as const;

export const LoginUserPayloadSchema: FastifySchema = {
  body: {
    type: "object",
    required: ["username", "password"],
    properties: {
      username: { type: "string" },
      password: { type: "string" },
    },
  },
} as const;
