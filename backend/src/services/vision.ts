import OpenAI from 'openai';
import fs from 'fs';
import { config, assertOpenAIConfigured } from '../config.js';
import type { InvoiceFields } from '../types.js';

const SYSTEM_PROMPT = `你是一个发票信息抽取助手。从发票图片中抽取以下字段并以 JSON 返回：
- invoiceNumber: 发票号码（字符串）
- date: 开票日期，格式 YYYY-MM-DD
- amount: 价税合计金额（数字，不要带货币符号）
- tax: 税额（数字）
- buyer: 购买方名称
- seller: 销售方名称

规则：
1. 只返回 JSON，不要解释。
2. 无法识别的字段填 null，不要猜测。
3. 金额保留两位小数。`;

export function createVisionClient(): OpenAI {
  assertOpenAIConfigured();
  return new OpenAI({ apiKey: config.openai.apiKey });
}

/**
 * 用 GPT-4o Vision 抽取发票字段。
 * 相比 Tesseract + 正则的优势：无需为每种票种维护模板，新票种可直接使用。
 */
export async function extractInvoiceFields(
  imagePath: string,
  client?: OpenAI
): Promise<InvoiceFields> {
  const openai = client ?? createVisionClient();
  const imageBuffer = fs.readFileSync(imagePath);
  const base64 = imageBuffer.toString('base64');
  const mime = imagePath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';

  const response = await openai.chat.completions.create({
    model: config.openai.model,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          { type: 'text', text: '请抽取这张发票的字段。' },
          { type: 'image_url', image_url: { url: `data:${mime};base64,${base64}`, detail: 'high' } },
        ],
      },
    ],
    temperature: 0,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('模型未返回内容');

  const parsed = JSON.parse(content) as Partial<InvoiceFields>;
  return {
    invoiceNumber: parsed.invoiceNumber ?? null,
    date: parsed.date ?? null,
    amount: typeof parsed.amount === 'number' ? parsed.amount : null,
    tax: typeof parsed.tax === 'number' ? parsed.tax : null,
    buyer: parsed.buyer ?? null,
    seller: parsed.seller ?? null,
  };
}
