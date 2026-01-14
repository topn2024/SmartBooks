import { Row, Col, Card, Statistic, Typography } from 'antd';
import {
  FileTextOutlined,
  AccountBookOutlined,
  RiseOutlined,
  FallOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

const { Title } = Typography;

const DashboardPage = () => {
  // Mock data for demonstration
  const stats = [
    {
      title: '本月凭证数',
      value: 128,
      icon: <FileTextOutlined style={{ fontSize: 24, color: '#1890ff' }} />,
      color: '#e6f7ff',
    },
    {
      title: '科目总数',
      value: 86,
      icon: <AccountBookOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
      color: '#f6ffed',
    },
    {
      title: '本月收入',
      value: 125800,
      prefix: '¥',
      icon: <RiseOutlined style={{ fontSize: 24, color: '#faad14' }} />,
      color: '#fffbe6',
    },
    {
      title: '本月支出',
      value: 89600,
      prefix: '¥',
      icon: <FallOutlined style={{ fontSize: 24, color: '#f5222d' }} />,
      color: '#fff2f0',
    },
  ];

  // Revenue trend chart options
  const revenueTrendOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['收入', '支出'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '收入',
        type: 'line',
        smooth: true,
        data: [120000, 132000, 101000, 134000, 90000, 230000, 210000, 180000, 195000, 220000, 125800, 0],
        itemStyle: { color: '#52c41a' },
        areaStyle: { color: 'rgba(82, 196, 26, 0.1)' },
      },
      {
        name: '支出',
        type: 'line',
        smooth: true,
        data: [80000, 92000, 81000, 94000, 70000, 130000, 110000, 95000, 105000, 120000, 89600, 0],
        itemStyle: { color: '#f5222d' },
        areaStyle: { color: 'rgba(245, 34, 45, 0.1)' },
      },
    ],
  };

  // Asset distribution pie chart options
  const assetDistributionOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '资产分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: [
          { value: 1048000, name: '银行存款' },
          { value: 735000, name: '应收账款' },
          { value: 580000, name: '固定资产' },
          { value: 484000, name: '存货' },
          { value: 300000, name: '其他资产' },
        ],
      },
    ],
  };

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>
        仪表盘
      </Title>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {stats.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 8,
                    background: stat.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {stat.icon}
                </div>
                <Statistic
                  title={stat.title}
                  value={stat.value}
                  prefix={stat.prefix}
                  valueStyle={{ fontSize: 24 }}
                />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Charts */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="收支趋势">
            <ReactECharts option={revenueTrendOption} style={{ height: 350 }} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="资产分布">
            <ReactECharts option={assetDistributionOption} style={{ height: 350 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
