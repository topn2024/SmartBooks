import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Table,
  Button,
  Space,
  Input,
  DatePicker,
  Tag,
  Card,
  Popconfirm,
  message,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title } = Typography;
const { RangePicker } = DatePicker;

interface Voucher {
  id: string;
  voucherNo: string;
  date: string;
  description: string;
  debitAmount: number;
  creditAmount: number;
  status: 'draft' | 'posted' | 'audited';
  createdBy: string;
  createdAt: string;
}

const statusMap = {
  draft: { color: 'default', text: '草稿' },
  posted: { color: 'processing', text: '已过账' },
  audited: { color: 'success', text: '已审核' },
};

const VouchersPage = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');

  // Mock data for demonstration
  const mockData: Voucher[] = [
    {
      id: '1',
      voucherNo: 'PZ-2024-001',
      date: '2024-01-15',
      description: '收到销售货款',
      debitAmount: 50000,
      creditAmount: 50000,
      status: 'audited',
      createdBy: '张三',
      createdAt: '2024-01-15 10:30:00',
    },
    {
      id: '2',
      voucherNo: 'PZ-2024-002',
      date: '2024-01-16',
      description: '支付办公费用',
      debitAmount: 3500,
      creditAmount: 3500,
      status: 'posted',
      createdBy: '李四',
      createdAt: '2024-01-16 14:20:00',
    },
    {
      id: '3',
      voucherNo: 'PZ-2024-003',
      date: '2024-01-17',
      description: '采购原材料',
      debitAmount: 25000,
      creditAmount: 25000,
      status: 'draft',
      createdBy: '王五',
      createdAt: '2024-01-17 09:15:00',
    },
  ];

  const handleDelete = (id: string) => {
    message.success('删除成功');
    console.log('Delete voucher:', id);
  };

  const columns: ColumnsType<Voucher> = [
    {
      title: '凭证号',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 140,
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '摘要',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '借方金额',
      dataIndex: 'debitAmount',
      key: 'debitAmount',
      width: 120,
      align: 'right',
      render: (amount: number) => `¥${amount.toLocaleString()}`,
    },
    {
      title: '贷方金额',
      dataIndex: 'creditAmount',
      key: 'creditAmount',
      width: 120,
      align: 'right',
      render: (amount: number) => `¥${amount.toLocaleString()}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: keyof typeof statusMap) => (
        <Tag color={statusMap[status].color}>{statusMap[status].text}</Tag>
      ),
    },
    {
      title: '制单人',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 100,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/vouchers/${record.id}`)}
          />
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            disabled={record.status === 'audited'}
            onClick={() => navigate(`/vouchers/${record.id}?edit=true`)}
          />
          <Popconfirm
            title="确定要删除这张凭证吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={record.status !== 'draft'}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>
          凭证管理
        </Title>
        <Button type="primary" icon={<PlusOutlined />}>
          新增凭证
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索凭证号或摘要"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
            allowClear
          />
          <RangePicker placeholder={['开始日期', '结束日期']} />
          <Button type="primary" icon={<SearchOutlined />}>
            查询
          </Button>
        </Space>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={mockData}
          rowKey="id"
          pagination={{
            total: mockData.length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>
    </div>
  );
};

export default VouchersPage;
