import { useState } from 'react';
import {
  Typography,
  Table,
  Button,
  Space,
  Input,
  Card,
  Tag,
  Modal,
  Form,
  Select,
  TreeSelect,
  Popconfirm,
  message,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title } = Typography;

interface Account {
  id: string;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  parentId: string | null;
  level: number;
  isActive: boolean;
  balance: number;
  children?: Account[];
}

const accountTypeMap = {
  asset: { color: 'blue', text: '资产' },
  liability: { color: 'orange', text: '负债' },
  equity: { color: 'purple', text: '所有者权益' },
  revenue: { color: 'green', text: '收入' },
  expense: { color: 'red', text: '费用' },
};

const AccountsPage = () => {
  const [searchText, setSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  // Mock data for demonstration
  const mockData: Account[] = [
    {
      id: '1',
      code: '1001',
      name: '库存现金',
      type: 'asset',
      parentId: null,
      level: 1,
      isActive: true,
      balance: 50000,
    },
    {
      id: '2',
      code: '1002',
      name: '银行存款',
      type: 'asset',
      parentId: null,
      level: 1,
      isActive: true,
      balance: 1250000,
      children: [
        {
          id: '21',
          code: '100201',
          name: '工商银行',
          type: 'asset',
          parentId: '2',
          level: 2,
          isActive: true,
          balance: 800000,
        },
        {
          id: '22',
          code: '100202',
          name: '建设银行',
          type: 'asset',
          parentId: '2',
          level: 2,
          isActive: true,
          balance: 450000,
        },
      ],
    },
    {
      id: '3',
      code: '1122',
      name: '应收账款',
      type: 'asset',
      parentId: null,
      level: 1,
      isActive: true,
      balance: 735000,
    },
    {
      id: '4',
      code: '2001',
      name: '短期借款',
      type: 'liability',
      parentId: null,
      level: 1,
      isActive: true,
      balance: 200000,
    },
    {
      id: '5',
      code: '2202',
      name: '应付账款',
      type: 'liability',
      parentId: null,
      level: 1,
      isActive: true,
      balance: 180000,
    },
    {
      id: '6',
      code: '4001',
      name: '实收资本',
      type: 'equity',
      parentId: null,
      level: 1,
      isActive: true,
      balance: 1000000,
    },
    {
      id: '7',
      code: '5001',
      name: '主营业务收入',
      type: 'revenue',
      parentId: null,
      level: 1,
      isActive: true,
      balance: 2500000,
    },
    {
      id: '8',
      code: '6001',
      name: '主营业务成本',
      type: 'expense',
      parentId: null,
      level: 1,
      isActive: true,
      balance: 1800000,
    },
  ];

  const handleDelete = (id: string) => {
    message.success('删除成功');
    console.log('Delete account:', id);
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      console.log('Form values:', values);
      message.success('保存成功');
      setIsModalOpen(false);
      form.resetFields();
    });
  };

  const columns: ColumnsType<Account> = [
    {
      title: '科目编码',
      dataIndex: 'code',
      key: 'code',
      width: 150,
    },
    {
      title: '科目名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '科目类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: keyof typeof accountTypeMap) => (
        <Tag color={accountTypeMap[type].color}>{accountTypeMap[type].text}</Tag>
      ),
    },
    {
      title: '余额',
      dataIndex: 'balance',
      key: 'balance',
      width: 150,
      align: 'right',
      render: (balance: number) => `¥${balance.toLocaleString()}`,
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'default'}>
          {isActive ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              form.setFieldsValue(record);
              setIsModalOpen(true);
            }}
          />
          <Popconfirm
            title="确定要删除这个科目吗？"
            description="删除后将无法恢复，且不能删除有子科目的科目。"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={!!record.children?.length}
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
          科目管理
        </Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
          新增科目
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索科目编码或名称"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
            allowClear
          />
          <Select
            placeholder="科目类型"
            style={{ width: 150 }}
            allowClear
            options={[
              { value: 'asset', label: '资产' },
              { value: 'liability', label: '负债' },
              { value: 'equity', label: '所有者权益' },
              { value: 'revenue', label: '收入' },
              { value: 'expense', label: '费用' },
            ]}
          />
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
          pagination={false}
          expandable={{
            defaultExpandAllRows: true,
          }}
        />
      </Card>

      <Modal
        title="科目信息"
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="code"
            label="科目编码"
            rules={[{ required: true, message: '请输入科目编码' }]}
          >
            <Input placeholder="请输入科目编码" />
          </Form.Item>
          <Form.Item
            name="name"
            label="科目名称"
            rules={[{ required: true, message: '请输入科目名称' }]}
          >
            <Input placeholder="请输入科目名称" />
          </Form.Item>
          <Form.Item
            name="type"
            label="科目类型"
            rules={[{ required: true, message: '请选择科目类型' }]}
          >
            <Select
              placeholder="请选择科目类型"
              options={[
                { value: 'asset', label: '资产' },
                { value: 'liability', label: '负债' },
                { value: 'equity', label: '所有者权益' },
                { value: 'revenue', label: '收入' },
                { value: 'expense', label: '费用' },
              ]}
            />
          </Form.Item>
          <Form.Item name="parentId" label="上级科目">
            <TreeSelect
              placeholder="请选择上级科目（可选）"
              allowClear
              treeData={mockData.map((item) => ({
                value: item.id,
                title: `${item.code} - ${item.name}`,
                children: item.children?.map((child) => ({
                  value: child.id,
                  title: `${child.code} - ${child.name}`,
                })),
              }))}
            />
          </Form.Item>
          <Form.Item name="isActive" label="状态" initialValue={true}>
            <Select
              options={[
                { value: true, label: '启用' },
                { value: false, label: '停用' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AccountsPage;
