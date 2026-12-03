import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { config } from '../config.js';
import { extractInvoiceFields } from '../services/vision.js';
import { insertInvoice, queryInvoices, getStatistics } from '../db.js';
import type { QueryParams } from '../types.js';

export const invoiceRouter = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(config.uploadDir, { recursive: true });
    cb(null, config.uploadDir);
  },
  filename: (_req, file, cb) => {
    const safe = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${path.extname(file.originalname)}`;
    cb(null, safe);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.maxFileSizeMB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error('仅支持 JPG / PNG / WEBP 图片'));
  },
});

// 上传并识别
invoiceRouter.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: '未收到文件' });
      return;
    }
    const fields = await extractInvoiceFields(req.file.path);
    const id = await insertInvoice(fields, req.file.path);
    res.json({ success: true, id, data: fields });
  } catch (err) {
    // 识别失败时删除已上传文件，避免脏数据
    if (req.file) fs.unlinkSync(req.file.path);
    const message = err instanceof Error ? err.message : '识别失败';
    res.status(500).json({ error: message });
  }
});

function parseQuery(req: import('express').Request): QueryParams {
  return {
    startDate: typeof req.query.startDate === 'string' ? req.query.startDate : undefined,
    endDate: typeof req.query.endDate === 'string' ? req.query.endDate : undefined,
    keyword: typeof req.query.keyword === 'string' ? req.query.keyword : undefined,
  };
}

// 按日期/关键词查询
invoiceRouter.get('/invoices', async (req, res) => {
  try {
    res.json(await queryInvoices(parseQuery(req)));
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : '查询失败' });
  }
});

// 月度统计
invoiceRouter.get('/statistics', async (req, res) => {
  try {
    res.json(await getStatistics(parseQuery(req)));
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : '统计失败' });
  }
});

// 静态访问已上传图片
invoiceRouter.get('/uploads/:name', (req, res) => {
  const name = path.basename(req.params.name);
  res.sendFile(path.join(config.uploadDir, name));
});
