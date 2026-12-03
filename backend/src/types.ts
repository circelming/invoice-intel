export interface InvoiceFields {
  invoiceNumber: string | null;
  date: string | null;        // YYYY-MM-DD
  amount: number | null;
  tax: number | null;
  buyer: string | null;
  seller: string | null;
}

export interface InvoiceRecord extends InvoiceFields {
  id: number;
  imagePath: string;
  createdAt: string;
}

export interface QueryParams {
  startDate?: string;
  endDate?: string;
  keyword?: string;
}

export interface Statistics {
  count: number;
  totalAmount: number;
  monthly: Array<{ month: string; count: number; totalAmount: number }>;
}
