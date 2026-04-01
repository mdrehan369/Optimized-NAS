export const envSchema = {
  type: "object",
  required: ["PORT", "HOST"],
  properties: {
    PORT: {
      type: "string",
      default: 5000,
    },
    HOST: {
      type: "string",
      default: "0.0.0.0",
    },
    COOKIE: {
      type: "string",
      default: "supersecretcookiekey",
    },
  },
};

export type EnvConfig = {
  PORT: number;
  HOST: string;
  COOKIE: string;
};

export const envOptions = {
  confKey: "config", // optional, default: 'config'
  schema: envSchema,
  dotenv: true,
};
