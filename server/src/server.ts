import { createApp } from './app/createApp.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

const app = createApp();

if (process.env.VERCEL !== '1') {
  const server = app.listen(env.PORT, () => {
    logger.info(`Rexora Backend Server running on port ${env.PORT}`, {
      port: env.PORT,
      environment: env.NODE_ENV,
      apiPrefix: env.API_PREFIX,
    });
  });

  // Graceful Shutdown
  const shutdown = (signal: string) => {
    logger.info(`Received ${signal}. Gracefully shutting down Rexora server...`);
    server.close(() => {
      logger.info('Server closed. Process terminating.');
      process.exit(0);
    });

    setTimeout(() => {
      logger.error('Forceful shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

export default app;
