import { useState } from 'react';
import { Card, Upload, Button, message, Typography, Descriptions, Spin } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd/es/upload/interface';
import { uploadInvoice } from '../api';

const { Paragraph, Text } = Typography;

interface ExtractedFields {
  invoiceNumber?: string | null;
  date?: string | null;
  amount?: number | null;
  tax?: number | null;
  buyer?: string | null;
  seller?: string | null;
}

export default function UploadTab() {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExtractedFields | null>(null);

  const handleUpload = async () => {
    const file = fileList[0]?.originFileObj as File | undefined;
    if (!file) {
      message.warning('请先选择一张发票图片');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await uploadInvoice(file);
      setResult(res.data as ExtractedFields);
      message.success('识别完成并已入库');
      setFileList([]);
    } catch (err) {
      message.error(err instanceof Error ? err.message : '识别失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="上传发票并智能识别" bordered={false}>
      <Paragraph type="secondary">
        上传发票照片或截图，系统用 GPT-4o Vision 抽取发票号码、日期、金额、税额、购销方，并自动入库。
      </Paragraph>
      <Spin spinning={loading}>
        <Upload
          accept="image/jpeg,image/png,image/webp"
          fileList={fileList}
          maxCount={1}
          beforeUpload={() => false}
          onChange={({ fileList: next }) => setFileList(next)}
        >
          <Button icon={<UploadOutlined />}>选择图片</Button>
        </Upload>
        <Button type="primary" onClick={handleUpload} loading={loading} style={{ marginTop: 16 }}>
          开始识别
        </Button>
      </Spin>

      {result && (
        <Descriptions title="识别结果" bordered column={2} style={{ marginTop: 24 }}>
          <Descriptions.Item label="发票号码">{result.invoiceNumber ?? '—'}</Descriptions.Item>
          <Descriptions.Item label="开票日期">{result.date ?? '—'}</Descriptions.Item>
          <Descriptions.Item label="价税合计">{result.amount ?? '—'}</Descriptions.Item>
          <Descriptions.Item label="税额">{result.tax ?? '—'}</Descriptions.Item>
          <Descriptions.Item label="购买方" span={2}>{result.buyer ?? '—'}</Descriptions.Item>
          <Descriptions.Item label="销售方" span={2}>{result.seller ?? '—'}</Descriptions.Item>
        </Descriptions>
      )}
      {!result && !loading && (
        <Text type="secondary" style={{ display: 'block', marginTop: 24 }}>
          未识别到字段的项会留空，不会用猜测值填充。
        </Text>
      )}
    </Card>
  );
}
