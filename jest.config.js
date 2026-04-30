export default {
  testEnvironment: "node",

  moduleNameMapper: {
    "^@/(.*)\\.js$": "<rootDir>/src/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
  },

  moduleFileExtensions: ["ts", "js", "json"],

  transform: {
    "^.+\\.ts$": "ts-jest",
  },
};
