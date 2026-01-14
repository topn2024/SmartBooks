import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { adminService } from '../../services/admin';
import { UserRole, RoleLabels } from '../../types';

const roles: { key: UserRole; color: string }[] = [
  { key: 'EMPLOYEE', color: '#666' },
  { key: 'ACCOUNTANT', color: '#1890ff' },
  { key: 'MANAGER', color: '#52c41a' },
  { key: 'ADMIN', color: '#722ed1' },
];

export default function UserCreateScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('EMPLOYEE');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('提示', '请输入用户姓名');
      return;
    }
    if (!email.trim()) {
      Alert.alert('提示', '请输入邮箱地址');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('提示', '请输入有效的邮箱地址');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await adminService.createUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        department: department.trim() || undefined,
        role: selectedRole,
      });

      Alert.alert(
        '创建成功',
        `用户 ${name} 已创建\n临时密码: ${result.tempPassword || '已发送至邮箱'}`,
        [{ text: '确定', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('错误', error.message || '创建失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scrollView}>
        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>基本信息</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>姓名 *</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入用户姓名"
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>邮箱 *</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入邮箱地址"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>手机号</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入手机号（选填）"
              placeholderTextColor="#999"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>部门</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入所属部门（选填）"
              placeholderTextColor="#999"
              value={department}
              onChangeText={setDepartment}
            />
          </View>
        </View>

        {/* Role Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>用户角色</Text>
          <View style={styles.roleGrid}>
            {roles.map((role) => (
              <TouchableOpacity
                key={role.key}
                style={[
                  styles.roleCard,
                  selectedRole === role.key && { borderColor: role.color, borderWidth: 2 },
                ]}
                onPress={() => setSelectedRole(role.key)}
              >
                <View
                  style={[
                    styles.roleIcon,
                    { backgroundColor: role.color + '20' },
                    selectedRole === role.key && { backgroundColor: role.color },
                  ]}
                >
                  <Ionicons
                    name={
                      role.key === 'ADMIN'
                        ? 'shield'
                        : role.key === 'MANAGER'
                        ? 'people'
                        : role.key === 'ACCOUNTANT'
                        ? 'calculator'
                        : 'person'
                    }
                    size={24}
                    color={selectedRole === role.key ? '#fff' : role.color}
                  />
                </View>
                <Text
                  style={[
                    styles.roleLabel,
                    selectedRole === role.key && { color: role.color, fontWeight: '600' },
                  ]}
                >
                  {RoleLabels[role.key]}
                </Text>
                {selectedRole === role.key && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={role.color}
                    style={styles.checkIcon}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Role Description */}
        <View style={styles.section}>
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color="#1890ff" />
            <Text style={styles.infoText}>
              {selectedRole === 'ADMIN' && '系统管理员可以管理用户、配置系统设置、查看系统日志等。'}
              {selectedRole === 'MANAGER' && '公司管理者可以审批报销、查看团队费用统计等。'}
              {selectedRole === 'ACCOUNTANT' && '财务人员可以录入凭证、查看财务报表、核销费用等。'}
              {selectedRole === 'EMPLOYEE' && '普通员工可以提交报销申请、查看个人报销记录等。'}
            </Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Ionicons name="person-add" size={20} color="#fff" />
          <Text style={styles.submitButtonText}>
            {isSubmitting ? '创建中...' : '创建用户'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#333',
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  roleCard: {
    width: '48%',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    margin: '1%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  roleLabel: {
    fontSize: 14,
    color: '#333',
  },
  checkIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#e6f7ff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    marginLeft: 8,
    lineHeight: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#722ed1',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#d9d9d9',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
