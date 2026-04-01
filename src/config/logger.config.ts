const logger = {
  transport: {
    target: "pino-pretty",
    options: {
      colorize: true,
      translateTime: "HH:MM:ss",
      ignore: "pid,hostname",
      singleLine: true,
      levelFirst: true,
    },
  },
  sync: true,
};

export default logger;
