import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const config = {
  port: Number(process.env.PORT ?? 3001),
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'invoice_management',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY ?? '',
    model: process.env.OPENAI_MODEL ?? 'gpt-4o',
  },
  uploadDir: path.resolve(process.cwd(), 'uploads'),
  maxFileSizeMB: Number(process.env.MAX_FILE_SIZE_MB ?? 10),
};

export function assertOpenAIConfigured(): void {
  if (!config.openai.apiKey) {
    throw new Error('未配置 OPENAI_API_KEY，无法使用 GPT-4o Vision 识别。');
  }
}
