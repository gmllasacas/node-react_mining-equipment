import { app } from './app';
import { prisma } from './prisma';
import { getMessages } from './i18n';

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;

const server = app.listen(PORT, () => {
  const msg = getMessages();
  console.log(msg.app.serverStarted(PORT));
  console.log(msg.app.healthCheckUrl(PORT));
});

// Manejo de apagado elegante (Graceful Shutdown)
async function shutdown() {
  const msg = getMessages();
  console.log(msg.app.shuttingDown);
  server.close(async () => {
    await prisma.$disconnect();
    console.log(msg.app.dbDisconnected);
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

