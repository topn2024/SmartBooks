import { useState } from 'react';
import {
  Typography,
  Card,
  Tabs,
  Table,
  DatePicker,
  Button,
  Space,
  Row,
  Col,
  Statistic,
} from 'antd';
import {
  DownloadOutlined,
  PrinterOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';

const { Title } = Typography;
const { RangePicker } = DatePicker;

interface BalanceSheetItem {
  id: string;
  name: string;
  currentPeriod: number;
  previousPeriod: number;
  children?: BalanceSheetItem[];
}

interface IncomeStatementItem {
  id: string;
  name: string;
  currentPeriod: number;
  previousPeriod: number;
}

const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState('balance-sheet');

  // Mock balance sheet data
  const balanceSheetData: BalanceSheetItem[] = [
    {
      id: '1',
      name: '流动资产',
      currentPeriod: 2035000,
      previousPeriod: 1850000,
      children: [
        { id: '11', name: '货币资金', currentPeriod: 1300000, previousPeriod: 1100000 },
        { id: '12', name: '应收账款', currentPeriod: 735000, previousPeriod: 750000 },
      ],
    },
    {
      id: '2',
      name: '非流动资产',
      currentPeriod: 580000,
      previousPeriod: 620000,
      children: [
        { id: '21', name: '固定资产', currentPeriod: 500000, previousPeriod: 540000 },
        { id: '22', name: '无形资产', currentPeriod: 80000, previousPeriod: 80000 },
      ],
    },
    {
      id: '3',
      name: '资产合计',
      currentPeriod: 2615000,
      previousPeriod: 2470000,
    },
  ];

  // Mock income statement data
  const incomeStatementData: IncomeStatementItem[] = [
    { id: '1', name: '一、营业收入', currentPeriod: 2500000, previousPeriod: 2200000 },
    { id: '2', name: '减：营业成本', currentPeriod: 1800000, previousPeriod: 1600000 },
    { id: '3', name: '    营业税金及附加', currentPeriod: 75000, previousPeriod: 66000 },
    { id: '4', name: '    销售费用', currentPeriod: 120000, previousPeriod: 100000 },
    { id: '5', name: '    管理费用', currentPeriod: 180000, previousPeriod: 150000 },
    { id: '6', name: '    财务费用', currentPeriod: 25000, previousPeriod: 20000 },
    { id: '7', name: '二、营业利润', currentPeriod: 300000, previousPeriod: 264000 },
    { id: '8', name: '加：营业外收入', currentPeriod: 15000, previousPeriod: 10000 },
    { id: '9', name: '减：营业外支出', currentPeriod: 5000, previousPeriod: 4000 },
    { id: '10', name: '三、利润总额', currentPeriod: 310000, previousPeriod: 270000 },
    { id: '11', name: '减：所得税费用', currentPeriod: 77500, previousPeriod: 67500 },
    { id: '12', name: '四、净利润', currentPeriod: 232500, previousPeriod: 202500 },
  ];

  const balanceSheetColumns: ColumnsType<BalanceSheetItem> = [
    {
      title: '项目',
      dataIndex: 'name',
      key: 'name',
      width: 250,
    },
    {
      title: '期末余额',
      dataIndex: 'currentPeriod',
      key: 'currentPeriod',
      width: 180,
      align: 'right',
      render: (value: number) => `¥${value.toLocaleString()}`,
    },
    {
      title: '年初余额',
      dataIndex: 'previousPeriod',
      key: 'previousPeriod',
      width: 180,
      align: 'right',
      render: (value: number) => `¥${value.toLocaleString()}`,
    },
    {
      title: '变动',
      key: 'change',
      width: 120,
      align: 'right',
      render: (_, record) => {
        const change = record.currentPeriod - record.previousPeriod;
        const percent = ((change / record.previousPeriod) * 100).toFixed(1);
        return (
          <span style={{ color: change >= 0 ? '#52c41a' : '#f5222d' }}>
            {change >= 0 ? '+' : ''}{percent}%
          </span>
        );
      },
    },
  ];

  const incomeStatementColumns: ColumnsType<IncomeStatementItem> = [
    {
      title: '项目',
      dataIndex: 'name',
      key: 'name',
      width: 250,
    },
    {
      title: '本期金额',
      dataIndex: 'currentPeriod',
      key: 'currentPeriod',
      width: 180,
      align: 'right',
      render: (value: number) => `¥${value.toLocaleString()}`,
    },
    {
      title: '上期金额',
      dataIndex: 'previousPeriod',
      key: 'previousPeriod',
      width: 180,
      align: 'right',
      render: (value: number) => `¥${value.toLocaleString()}`,
    },
    {
      title: '变动',
      key: 'change',
      width: 120,
      align: 'right',
      render: (_, record) => {
        const change = record.currentPeriod - record.previousPeriod;
        const percent = ((change / record.previousPeriod) * 100).toFixed(1);
        return (
          <span style={{ color: change >= 0 ? '#52c41a' : '#f5222d' }}>
            {change >= 0 ? '+' : ''}{percent}%
          </span>
        );
      },
    },
  ];

  // Profit trend chart
  const profitTrendOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['营业收入', '营业成本', '净利润'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '营业收入',
        type: 'bar',
        data: [180000, 200000, 190000, 210000, 220000, 250000, 240000, 230000, 200000, 210000, 220000, 250000],
        itemStyle: { color: '#1890ff' },
      },
      {
        name: '营业成本',
        type: 'bar',
        data: [130000, 145000, 138000, 152000, 160000, 180000, 174000, 167000, 145000, 153000, 160000, 180000],
        itemStyle: { color: '#ff7a45' },
      },
      {
        name: '净利润',
        type: 'line',
        data: [15000, 17000, 16000, 18000, 19000, 23000, 22000, 20000, 17000, 18000, 19000, 23000],
        itemStyle: { color: '#52c41a' },
      },
    ],
  };

  const items = [
    {
      key: 'balance-sheet',
      label: '资产负债表',
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={8}>
              <Card>
                <Statistic
                  title="资产总额"
                  value={2615000}
                  prefix="¥"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="负债总额"
                  value={380000}
                  prefix="¥"
                  valueStyle={{ color: '#ff7a45' }}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="所有者权益"
                  value={2235000}
                  prefix="¥"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
          </Row>
          <Card>
            <Table
              columns={balanceSheetColumns}
              dataSource={balanceSheetData}
              rowKey="id"
              pagination={false}
              expandable={{ defaultExpandAllRows: true }}
            />
          </Card>
        </div>
      ),
    },
    {
      key: 'income-statement',
      label: '利润表',
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={8}>
              <Card>
                <Statistic
                  title="营业收入"
                  value={2500000}
                  prefix="¥"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="营业利润"
                  value={300000}
                  prefix="¥"
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="净利润"
                  value={232500}
                  prefix="¥"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
          </Row>
          <Card style={{ marginBottom: 16 }}>
            <ReactECharts option={profitTrendOption} style={{ height: 300 }} />
          </Card>
          <Card>
            <Table
              columns={incomeStatementColumns}
              dataSource={incomeStatementData}
              rowKey="id"
              pagination={false}
            />
          </Card>
        </div>
      ),
    },
    {
      key: 'cash-flow',
      label: '现金流量表',
      children: (
        <Card>
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
            现金流量表功能开发中...
          </div>
        </Card>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>
          财务报表
        </Title>
        <Space>
          <RangePicker
            picker="month"
            defaultValue={[dayjs().startOf('year'), dayjs()]}
          />
          <Button icon={<DownloadOutlined />}>导出</Button>
          <Button icon={<PrinterOutlined />}>打印</Button>
        </Space>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={items}
      />
    </div>
  );
};

export default ReportsPage;
