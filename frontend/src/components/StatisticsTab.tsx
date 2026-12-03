import { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, message, Empty } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { getStatistics } from '../api';
import type { MonthlyStat, Statistics } from '../types';

export default function StatisticsTab() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setStats(await getStatistics({}));
    } catch (err) {
      message.error(err instanceof Error ? err.message : '统计失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const columns: ColumnsType<MonthlyStat> = [
    { title: '月份', dataIndex: 'month', key: 'month' },
    { title: '发票数', dataIndex: 'count', key: 'count' },
    {
      title: '金额合计', dataIndex: 'totalAmount', key: 'totalAmount',
      render: (v) => `¥${Number(v).toFixed(2)}`,
    },
  ];

  return (
    <Card title="统计分析" loading={loading} bordered={false}>
      <Row gutter={16}>
        <Col span={12}>
          <Card><Statistic title="发票总数" value={stats?.count ?? 0} /></Card>
        </Col>
        <Col span={12}>
          <Card>
            <Statistic
              title="金额合计"
              value={stats?.totalAmount ?? 0}
              precision={2}
              prefix="¥"
            />
          </Card>
        </Col>
      </Row>
      <div style={{ marginTop: 24 }}>
        {stats?.monthly.length ? (
          <Table rowKey="month" columns={columns} dataSource={stats.monthly} pagination={false} />
        ) : (
          <Empty description="暂无数据" />
        )}
      </div>
    </Card>
  );
}
