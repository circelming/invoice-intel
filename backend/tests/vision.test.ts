import { test } from 'node:test';
import assert from 'node:assert/strict';
import OpenAI from 'openai';
import { extractInvoiceFields } from '../src/services/vision.js';
import fs from 'fs';
import os from 'os';
import path from 'path';

/**
 * 用 mock 的 OpenAI 客户端测试字段解析逻辑，不依赖真实 API Key。
 * 重点验证：JSON 解析、字段缺失填 null、类型收敛。
 */
function mockClient(content: string): OpenAI {
  return {
    chat: {
      completions: {
        create: async () => ({
          choices: [{ message: { content } }],
        }),
      },
    },
  } as unknown as OpenAI;
}

function tempImage(): string {
  const file = path.join(os.tmpdir(), `invoice-test-${Date.now()}.png`);
  fs.writeFileSync(file, Buffer.from('fake-image-bytes'));
  return file;
}

test('完整字段解析', async () => {
  const file = tempImage();
  const client = mockClient(JSON.stringify({
    invoiceNumber: '04400230011112345678',
    date: '2026-06-15',
    amount: 1130.00,
    tax: 130.00,
    buyer: '中南财经政法大学',
    seller: '某某科技有限公司',
  }));
  const result = await extractInvoiceFields(file, client);
  assert.equal(result.invoiceNumber, '04400230011112345678');
  assert.equal(result.date, '2026-06-15');
  assert.equal(result.amount, 1130);
  assert.equal(result.tax, 130);
  fs.unlinkSync(file);
});

test('缺失字段填 null，不猜测', async () => {
  const file = tempImage();
  const client = mockClient(JSON.stringify({ invoiceNumber: '123', amount: '99.9' }));
  const result = await extractInvoiceFields(file, client);
  assert.equal(result.invoiceNumber, '123');
  assert.equal(result.amount, null, '字符串类型金额应被拒绝');
  assert.equal(result.buyer, null);
  assert.equal(result.date, null);
  fs.unlinkSync(file);
});
