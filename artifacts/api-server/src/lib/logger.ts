import pino from "pino";
import pretty from "pino-pretty";

const isProduction = process.env.NODE_ENV === "production";

// Write directly to a stream in development, avoiding worker initialization
// conflicts with TypeScript watch mode. Production logs remain structured JSON.
export const logger = pino(
  {
    level: process.env.LOG_LEVEL ?? "info",
    redact: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
    ],
  },
  isProduction ? undefined : pretty({ colorize: Boolean(process.stdout.isTTY) }),
);
