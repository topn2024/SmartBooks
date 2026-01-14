import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Card,
  Descriptions,
  Table,
  Button,
  Space,
  Tag,
  Divider,
} from 'antd';
import { ArrowLeftOutlined, EditOutlined, PrinterOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title } = Typography;

interface VoucherEntry {
  id: string;
  accountCode: string;
  accountName: string;
  description: string;
  debitAmount: number;
  creditAmount: number;
}

const statusMap = {
  draft: { color: 'default', text: '草稿' },
  posted: { color: 'processing', text: '已过账' },
  audited: { color: 'success', text: '已审核' },
};

const VoucherDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Mock data for demonstration
  const voucher = {
    id: id || '1',
    voucherNo: 'PZ-2024-001',
    date: '2024-01-15',
    description: '收到销售货款',
    status: 'audited' as const,
    createdBy: '张三',
    createdAt: '2024-01-15 10:30:00',
    auditedBy: '李四',
    auditedAt: '2024-01-15 15:00:00',
  };

  const entries: VoucherEntry[] = [
    {
      id: '1',
      accountCode: '1001',
      accountName: '银行存款',
      description: '收到客户A销售款',
      debitAmount: 50000,
      creditAmount: 0,
    },
    {
      id: '2',
      accountCode: '1122',
      accountName: '应收账款',
      description: '冲销应收账款',
      debitAmount: 0,
      creditAmount: 50000,
    },
  ];

  const columns: ColumnsType<VoucherEntry> = [
    {
      title: '科目编码',
      dataIndex: 'accountCode',
      key: 'accountCode',
      width: 120,
    },
    {
      title: '科目名称',
      dataIndex: 'accountName',
      key: 'accountName',
      width: 150,
    },
    {
      title: '摘要',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '借方金额',
      dataIndex: 'debitAmount',
      key: 'debitAmount',
      width: 150,
      align: 'right',
      render: (amount: number) => (amount > 0 ? `¥${amount.toLocaleString()}` : '-'),
    },
    {
      title: '贷方金额',
      dataIndex: 'creditAmount',
      key: 'creditAmount',
      width: 150,
      align: 'right',
      render: (amount: number) => (amount > 0 ? `¥${amount.toLocaleString()}` : '-'),
    },
  ];

  const totalDebit = entries.reduce((sum, entry) => sum + entry.debitAmount, 0);
  const totalCredit = entries.reduce((sum, entry) => sum + entry.creditAmount, 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/vouchers')}>
            返回
          </Button>
          <Title level={4} style={{ margin: 0 }}>
            凭证详情
          </Title>
        </Space>
        <Space>
          <Button icon={<PrinterOutlined />}>打印</Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            disabled={voucher.status === 'audited'}
            onClick={() => navigate(`/vouchers/${id}?edit=true`)}
          >
            编辑
          </Button>
        </Space>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Descriptions title="基本信息" column={{ xs: 1, sm: 2, md: 3 }}>
          <Descriptions.Item label="凭证号">{voucher.voucherNo}</Descriptions.Item>
          <Descriptions.Item label="凭证日期">
            {dayjs(voucher.date).format('YYYY-MM-DD')}
          </Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={statusMap[voucher.status].color}>
              {statusMap[voucher.status].text}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="摘要">{voucher.description}</Descriptions.Item>
          <Descriptions.Item label="制单人">{voucher.createdBy}</Descriptions.Item>
          <Descriptions.Item label="制单时间">
            {dayjs(voucher.createdAt).format('YYYY-MM-DD HH:mm:ss')}
          </Descriptions.Item>
          {voucher.auditedBy && (
            <>
              <Descriptions.Item label="审核人">{voucher.auditedBy}</Descriptions.Item>
              <Descriptions.Item label="审核时间">
                {dayjs(voucher.auditedAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </>
          )}
        </Descriptions>
      </Card>

      <Card title="凭证分录">
        <Table
          columns={columns}
          dataSource={entries}
          rowKey="id"
          pagination={false}
          summary={() => (
            <Table.Summary>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={3}>
                  <strong>合计</strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right">
                  <strong>¥{totalDebit.toLocaleString()}</strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <strong>¥{totalCredit.toLocaleString()}</strong>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
        <Divider />
        <div style={{ textAlign: 'right' }}>
          <Space size="large">
            <span>借方合计：<strong style={{ color: '#1890ff' }}>¥{totalDebit.toLocaleString()}</strong></span>
            <span>贷方合计：<strong style={{ color: '#52c41a' }}>¥{totalCredit.toLocaleString()}</strong></span>
            <span>
              差额：
              <strong style={{ color: totalDebit === totalCredit ? '#52c41a' : '#f5222d' }}>
                ¥{Math.abs(totalDebit - totalCredit).toLocaleString()}
              </strong>
            </span>
          </Space>
        </div>
      </Card>
    </div>
  );
};

export default VoucherDetailPage;
