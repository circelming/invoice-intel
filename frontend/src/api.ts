import axios from 'axios';
import type { InvoiceRecord, Statistics } from './types';

const http = axios.create({ baseURL: '/api', timeout: 60000 });

export async function uploadInvoice(file: File) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await http.post('/upload', form);
  return data as { success: boolean; id: number; data: Record<string, unknown> };
}

export async function queryInvoices(params: { startDate?: string; endDate?: string; keyword?: string }) {
  const { data } = await http.get<InvoiceRecord[]>('/invoices', { params });
  return data;
}

export async function getStatistics(params: { startDate?: string; endDate?: string; keyword?: string }) {
  const { data } = await http.get<Statistics>('/statistics', { params });
  return data;
}
