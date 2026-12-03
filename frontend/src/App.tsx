import { useState } from 'react';
import { Layout, Menu, Typography } from 'antd';
import {
  UploadOutlined,
  SearchOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import UploadTab from './components/UploadTab';
import QueryTab from './components/QueryTab';
import StatisticsTab from './components/StatisticsTab';

const { Header, Content } = Layout;
const { Title } = Typography;

type TabKey = 'upload' | 'query' | 'statistics';

const items = [
  { key: 'upload', icon: <UploadOutlined />, label: '上传识别' },
  { key: 'query', icon: <SearchOutlined />, label: '查询发票' },
  { key: 'statistics', icon: <BarChartOutlined />, label: '统计分析' },
];

export default function App() {
  const [active, setActive] = useState<TabKey>('upload');

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Title level={4} style={{ color: '#fff', margin: 0, whiteSpace: 'nowrap' }}>
          发票智能管理系统
        </Title>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[active]}
          items={items}
          onClick={({ key }) => setActive(key as TabKey)}
          style={{ flex: 1, minWidth: 0 }}
        />
      </Header>
      <Content style={{ padding: 24, maxWidth: 1200, width: '100%', margin: '0 auto' }}>
        {active === 'upload' && <UploadTab />}
        {active === 'query' && <QueryTab />}
        {active === 'statistics' && <StatisticsTab />}
      </Content>
    </Layout>
  );
}
