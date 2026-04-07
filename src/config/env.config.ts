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
    MONGO_DB_URI: {
      type: "string",
      default: "mongodb://localhost:27017/optimized_nas",
    },
    JWT_SECRET: {
      type: "string",
      default: "secret",
    },
  },
};

export type EnvConfig = {
  PORT: number;
  HOST: string;
  COOKIE: string;
  MONGO_DB_URI: string;
  JWT_SECRET: string;
};

export const envOptions = {
  confKey: "config", // optional, default: 'config'
  schema: envSchema,
  dotenv: true,
};
