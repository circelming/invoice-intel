export interface InvoiceRecord {
  id: number;
  invoiceNumber: string | null;
  date: string | null;
  amount: number | null;
  tax: number | null;
  buyer: string | null;
  seller: string | null;
  imagePath: string;
  createdAt: string;
}

export interface MonthlyStat {
  month: string;
  count: number;
  totalAmount: number;
}

export interface Statistics {
  count: number;
  totalAmount: number;
  monthly: MonthlyStat[];
}
