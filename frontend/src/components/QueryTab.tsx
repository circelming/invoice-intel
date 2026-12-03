import { useEffect, useState } from 'react';
import { Card, DatePicker, Input, Button, Table, Space, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { queryInvoices } from '../api';
import type { InvoiceRecord } from '../types';

export default function QueryTab() {
  const [range, setRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [keyword, setKeyword] = useState('');
  const [rows, setRows] = useState<InvoiceRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await queryInvoices({
        startDate: range?.[0]?.format('YYYY-MM-DD'),
        endDate: range?.[1]?.format('YYYY-MM-DD'),
        keyword: keyword.trim() || undefined,
      });
      setRows(data);
    } catch (err) {
      message.error(err instanceof Error ? err.message : '查询失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const columns: ColumnsType<InvoiceRecord> = [
    { title: '发票号码', dataIndex: 'invoiceNumber', key: 'invoiceNumber', render: (v) => v ?? '—' },
    { title: '开票日期', dataIndex: 'date', key: 'date', render: (v) => v ?? '—' },
    { title: '价税合计', dataIndex: 'amount', key: 'amount', render: (v) => (v == null ? '—' : `¥${Number(v).toFixed(2)}`) },
    { title: '税额', dataIndex: 'tax', key: 'tax', render: (v) => (v == null ? '—' : `¥${Number(v).toFixed(2)}`) },
    { title: '购买方', dataIndex: 'buyer', key: 'buyer', render: (v) => v ?? '—' },
    { title: '销售方', dataIndex: 'seller', key: 'seller', render: (v) => v ?? '—' },
  ];

  return (
    <Card title="查询发票" bordered={false}>
      <Space wrap style={{ marginBottom: 16 }}>
        <DatePicker.RangePicker
          value={range}
          onChange={(v) => setRange(v as typeof range)}
          placeholder={['开始日期', '结束日期']}
        />
        <Input
          allowClear
          placeholder="发票号码 / 购买方 / 销售方"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ width: 280 }}
          onPressEnter={load}
        />
        <Button type="primary" onClick={load} loading={loading}>查询</Button>
      </Space>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={rows}
        loading={loading}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
        scroll={{ x: 900 }}
      />
    </Card>
  );
}
