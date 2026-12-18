import app from "./app";
import { logger } from "./lib/logger";
import { seedDemo } from "./lib/seed";

const rawPort = process.env.API_PORT ?? process.env.PORT ?? "5000";
const host = process.env.API_HOST ?? "127.0.0.1";

const port = Number(rawPort);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function start(): Promise<void> {
  await seedDemo();
  app.listen(port, host, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }

    logger.info({ port, host }, "Server listening");
  });
}

start().catch((err: unknown) => {
  logger.error({ err }, "Unable to initialize demo data");
  process.exit(1);
});
