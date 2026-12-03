import mysql, { type Pool, type RowDataPacket } from 'mysql2/promise';

type SqlValue = string | number | null;
import { config } from './config.js';
import type { InvoiceFields, InvoiceRecord, QueryParams, Statistics } from './types.js';

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.database,
      waitForConnections: true,
      connectionLimit: 10,
      charset: 'utf8mb4',
    });
  }
  return pool;
}

export async function initSchema(): Promise<void> {
  await getPool().execute(`
    CREATE TABLE IF NOT EXISTS invoices (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      invoice_number VARCHAR(64),
      invoice_date DATE,
      amount DECIMAL(12,2),
      tax DECIMAL(12,2),
      buyer VARCHAR(255),
      seller VARCHAR(255),
      image_path VARCHAR(512) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_date (invoice_date),
      INDEX idx_number (invoice_number)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

export async function insertInvoice(fields: InvoiceFields, imagePath: string): Promise<number> {
  const [result] = await getPool().execute(
    `INSERT INTO invoices
      (invoice_number, invoice_date, amount, tax, buyer, seller, image_path)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [fields.invoiceNumber, fields.date, fields.amount, fields.tax, fields.buyer, fields.seller, imagePath]
  );
  return Number((result as { insertId: number }).insertId);
}

export async function queryInvoices(params: QueryParams): Promise<InvoiceRecord[]> {
  const conditions: string[] = [];
  const values: SqlValue[] = [];

  if (params.startDate) { conditions.push('invoice_date >= ?'); values.push(params.startDate); }
  if (params.endDate) { conditions.push('invoice_date <= ?'); values.push(params.endDate); }
  if (params.keyword) {
    conditions.push('(invoice_number LIKE ? OR buyer LIKE ? OR seller LIKE ?)');
    const kw = `%${params.keyword}%`;
    values.push(kw, kw, kw);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await getPool().execute(
    `SELECT id, invoice_number, invoice_date, amount, tax, buyer, seller, image_path, created_at
     FROM invoices ${where} ORDER BY invoice_date DESC, id DESC LIMIT 500`,
    values
  );

  return (rows as RowDataPacket[]).map((row) => ({
    id: Number(row.id),
    invoiceNumber: row.invoice_number,
    date: row.invoice_date ? String(row.invoice_date).slice(0, 10) : null,
    amount: row.amount === null ? null : Number(row.amount),
    tax: row.tax === null ? null : Number(row.tax),
    buyer: row.buyer,
    seller: row.seller,
    imagePath: row.image_path,
    createdAt: String(row.created_at),
  }));
}

export async function getStatistics(params: QueryParams): Promise<Statistics> {
  const conditions: string[] = [];
  const values: SqlValue[] = [];
  if (params.startDate) { conditions.push('invoice_date >= ?'); values.push(params.startDate); }
  if (params.endDate) { conditions.push('invoice_date <= ?'); values.push(params.endDate); }
  if (params.keyword) {
    conditions.push('(invoice_number LIKE ? OR buyer LIKE ? OR seller LIKE ?)');
    const kw = `%${params.keyword}%`;
    values.push(kw, kw, kw);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [summary] = await getPool().execute(
    `SELECT COUNT(*) AS cnt, COALESCE(SUM(amount),0) AS total FROM invoices ${where}`,
    values
  );
  const s = (summary as RowDataPacket[])[0];

  const [monthlyRows] = await getPool().execute(
    `SELECT DATE_FORMAT(invoice_date, '%Y-%m') AS month,
            COUNT(*) AS cnt, COALESCE(SUM(amount),0) AS total
     FROM invoices ${where}
     GROUP BY DATE_FORMAT(invoice_date, '%Y-%m') ORDER BY month`,
    values
  );

  return {
    count: Number(s.cnt),
    totalAmount: Number(s.total),
    monthly: (monthlyRows as RowDataPacket[]).map((r) => ({
      month: String(r.month),
      count: Number(r.cnt),
      totalAmount: Number(r.total),
    })),
  };
}
