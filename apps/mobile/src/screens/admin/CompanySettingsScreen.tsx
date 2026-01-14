import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { adminService } from '../../services/admin';

interface CompanyInfo {
  name: string;
  shortName: string;
  taxNumber: string;
  address: string;
  phone: string;
  email: string;
  legalPerson: string;
  bankName: string;
  bankAccount: string;
}

export default function CompanySettingsScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [info, setInfo] = useState<CompanyInfo>({
    name: '',
    shortName: '',
    taxNumber: '',
    address: '',
    phone: '',
    email: '',
    legalPerson: '',
    bankName: '',
    bankAccount: '',
  });

  useEffect(() => {
    loadCompanyInfo();
  }, []);

  const loadCompanyInfo = async () => {
    try {
      const data = await adminService.getCompanyInfo();
      setInfo(data);
    } catch (error) {
      // Use demo data
      setInfo({
        name: '示例科技有限公司',
        shortName: '示例科技',
        taxNumber: '91310000MA1G0XYZ12',
        address: '上海市浦东新区张江高科技园区',
        phone: '021-12345678',
        email: 'contact@example.com',
        legalPerson: '张三',
        bankName: '中国工商银行上海分行',
        bankAccount: '1234567890123456789',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!info.name.trim()) {
      Alert.alert('提示', '请输入公司名称');
      return;
    }

    setSaving(true);
    try {
      await adminService.updateCompanyInfo(info);
      Alert.alert('成功', '企业信息已保存');
    } catch (error) {
      Alert.alert('错误', '保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof CompanyInfo, value: string) => {
    setInfo((prev) => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#722ed1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Basic Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>基本信息</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>公司全称 *</Text>
          <TextInput
            style={styles.input}
            value={info.name}
            onChangeText={(v) => updateField('name', v)}
            placeholder="请输入公司全称"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>公司简称</Text>
          <TextInput
            style={styles.input}
            value={info.shortName}
            onChangeText={(v) => updateField('shortName', v)}
            placeholder="请输入公司简称"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>统一社会信用代码</Text>
          <TextInput
            style={styles.input}
            value={info.taxNumber}
            onChangeText={(v) => updateField('taxNumber', v)}
            placeholder="请输入统一社会信用代码"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>法定代表人</Text>
          <TextInput
            style={styles.input}
            value={info.legalPerson}
            onChangeText={(v) => updateField('legalPerson', v)}
            placeholder="请输入法定代表人姓名"
            placeholderTextColor="#999"
          />
        </View>
      </View>

      {/* Contact Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>联系方式</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>公司地址</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            value={info.address}
            onChangeText={(v) => updateField('address', v)}
            placeholder="请输入公司地址"
            placeholderTextColor="#999"
            multiline
            numberOfLines={2}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>联系电话</Text>
          <TextInput
            style={styles.input}
            value={info.phone}
            onChangeText={(v) => updateField('phone', v)}
            placeholder="请输入联系电话"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>电子邮箱</Text>
          <TextInput
            style={styles.input}
            value={info.email}
            onChangeText={(v) => updateField('email', v)}
            placeholder="请输入电子邮箱"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      </View>

      {/* Bank Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>银行信息</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>开户银行</Text>
          <TextInput
            style={styles.input}
            value={info.bankName}
            onChangeText={(v) => updateField('bankName', v)}
            placeholder="请输入开户银行"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>银行账号</Text>
          <TextInput
            style={styles.input}
            value={info.bankAccount}
            onChangeText={(v) => updateField('bankAccount', v)}
            placeholder="请输入银行账号"
            placeholderTextColor="#999"
            keyboardType="number-pad"
          />
        </View>
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Ionicons name="save" size={20} color="#fff" />
        <Text style={styles.saveButtonText}>{saving ? '保存中...' : '保存更改'}</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  multilineInput: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: '#722ed1',
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#d9d9d9',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
