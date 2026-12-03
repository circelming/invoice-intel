import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { initSchema } from './db.js';
import { invoiceRouter } from './routes/invoices.js';

async function main() {
  await initSchema();

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api', invoiceRouter);

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.listen(config.port, () => {
    console.log(`发票管理系统后端已启动: http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error('启动失败:', err);
  process.exit(1);
});
