import 'dotenv/config';
import { app } from './app';
import { connectDB } from './config/db';

const PORT = Number(process.env.PORT) || 4000;

async function start(): Promise<void> {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
    console.log(`Healthcheck: http://localhost:${PORT}/health`);
  });
}

start().catch((error) => {
  console.error('Не удалось запустить сервер:', error);
  process.exit(1);
});