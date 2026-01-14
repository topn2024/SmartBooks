import { useState } from 'react';
import {
  Typography,
  Card,
  Tabs,
  Form,
  Input,
  Button,
  Switch,
  Select,
  Divider,
  message,
  Avatar,
  Upload,
  Space,
  Table,
  Tag,
  Popconfirm,
} from 'antd';
import {
  UserOutlined,
  LockOutlined,
  BellOutlined,
  TeamOutlined,
  SettingOutlined,
  UploadOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useAuthStore } from '@/stores/auth';

const { Title, Text } = Typography;

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  lastLogin: string;
}

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const { user } = useAuthStore();
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  // Mock users data
  const usersData: User[] = [
    {
      id: '1',
      username: '张三',
      email: 'zhangsan@example.com',
      role: 'admin',
      status: 'active',
      lastLogin: '2024-01-15 10:30:00',
    },
    {
      id: '2',
      username: '李四',
      email: 'lisi@example.com',
      role: 'accountant',
      status: 'active',
      lastLogin: '2024-01-14 16:20:00',
    },
    {
      id: '3',
      username: '王五',
      email: 'wangwu@example.com',
      role: 'viewer',
      status: 'inactive',
      lastLogin: '2024-01-10 09:15:00',
    },
  ];

  const roleMap = {
    admin: { color: 'red', text: '管理员' },
    accountant: { color: 'blue', text: '会计' },
    viewer: { color: 'default', text: '查看者' },
  };

  const handleProfileSubmit = (values: unknown) => {
    console.log('Profile values:', values);
    message.success('个人信息保存成功');
  };

  const handlePasswordSubmit = (values: unknown) => {
    console.log('Password values:', values);
    message.success('密码修改成功');
    passwordForm.resetFields();
  };

  const userColumns: ColumnsType<User> = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: keyof typeof roleMap) => (
        <Tag color={roleMap[role].color}>{roleMap[role].text}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      title: '最后登录',
      dataIndex: 'lastLogin',
      key: 'lastLogin',
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} />
          <Popconfirm
            title="确定要删除此用户吗？"
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const items = [
    {
      key: 'profile',
      label: (
        <span>
          <UserOutlined />
          个人信息
        </span>
      ),
      children: (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
            <Avatar size={80} icon={<UserOutlined />} />
            <div style={{ marginLeft: 24 }}>
              <Title level={5} style={{ margin: 0 }}>
                {user?.username || '用户'}
              </Title>
              <Text type="secondary">{user?.email || 'user@example.com'}</Text>
              <div style={{ marginTop: 8 }}>
                <Upload showUploadList={false}>
                  <Button icon={<UploadOutlined />} size="small">
                    更换头像
                  </Button>
                </Upload>
              </div>
            </div>
          </div>
          <Divider />
          <Form
            form={profileForm}
            layout="vertical"
            onFinish={handleProfileSubmit}
            initialValues={{
              username: user?.username,
              email: user?.email,
            }}
            style={{ maxWidth: 500 }}
          >
            <Form.Item
              name="username"
              label="用户名"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱地址' },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="手机号">
              <Input />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: 'security',
      label: (
        <span>
          <LockOutlined />
          安全设置
        </span>
      ),
      children: (
        <Card>
          <Title level={5}>修改密码</Title>
          <Form
            form={passwordForm}
            layout="vertical"
            onFinish={handlePasswordSubmit}
            style={{ maxWidth: 500 }}
          >
            <Form.Item
              name="currentPassword"
              label="当前密码"
              rules={[{ required: true, message: '请输入当前密码' }]}
            >
              <Input.Password />
            </Form.Item>
            <Form.Item
              name="newPassword"
              label="新密码"
              rules={[
                { required: true, message: '请输入新密码' },
                { min: 6, message: '密码至少6个字符' },
              ]}
            >
              <Input.Password />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              label="确认新密码"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: '请确认新密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('两次输入的密码不一致'));
                  },
                }),
              ]}
            >
              <Input.Password />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                修改密码
              </Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: 'notifications',
      label: (
        <span>
          <BellOutlined />
          通知设置
        </span>
      ),
      children: (
        <Card>
          <Form layout="vertical" style={{ maxWidth: 500 }}>
            <Form.Item label="邮件通知" name="emailNotification" valuePropName="checked">
              <Switch defaultChecked />
            </Form.Item>
            <Form.Item label="系统消息" name="systemNotification" valuePropName="checked">
              <Switch defaultChecked />
            </Form.Item>
            <Form.Item label="凭证审核提醒" name="voucherReminder" valuePropName="checked">
              <Switch defaultChecked />
            </Form.Item>
            <Form.Item label="报表生成提醒" name="reportReminder" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item>
              <Button type="primary">保存设置</Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: 'users',
      label: (
        <span>
          <TeamOutlined />
          用户管理
        </span>
      ),
      children: (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <Title level={5} style={{ margin: 0 }}>
              用户列表
            </Title>
            <Button type="primary">添加用户</Button>
          </div>
          <Table
            columns={userColumns}
            dataSource={usersData}
            rowKey="id"
            pagination={false}
          />
        </Card>
      ),
    },
    {
      key: 'system',
      label: (
        <span>
          <SettingOutlined />
          系统设置
        </span>
      ),
      children: (
        <Card>
          <Form layout="vertical" style={{ maxWidth: 500 }}>
            <Form.Item label="公司名称" name="companyName">
              <Input defaultValue="示例公司" />
            </Form.Item>
            <Form.Item label="会计期间" name="fiscalYear">
              <Select
                defaultValue="calendar"
                options={[
                  { value: 'calendar', label: '自然年度（1月-12月）' },
                  { value: 'fiscal', label: '财政年度（4月-3月）' },
                ]}
              />
            </Form.Item>
            <Form.Item label="默认货币" name="currency">
              <Select
                defaultValue="CNY"
                options={[
                  { value: 'CNY', label: '人民币 (CNY)' },
                  { value: 'USD', label: '美元 (USD)' },
                  { value: 'EUR', label: '欧元 (EUR)' },
                ]}
              />
            </Form.Item>
            <Form.Item label="数字格式" name="numberFormat">
              <Select
                defaultValue="1,234.56"
                options={[
                  { value: '1,234.56', label: '1,234.56' },
                  { value: '1.234,56', label: '1.234,56' },
                ]}
              />
            </Form.Item>
            <Form.Item>
              <Button type="primary">保存设置</Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>
        系统设置
      </Title>
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        tabPosition="left"
        items={items}
        style={{ minHeight: 500 }}
      />
    </div>
  );
};

export default SettingsPage;
