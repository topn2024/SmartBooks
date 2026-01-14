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
import { Ionicons } from '@expo/vector-icons';
import { vouchersService } from '../../services/vouchers';
import { Account } from '../../types';
import AccountSelector from '../../components/AccountSelector';
import DatePicker from '../../components/DatePicker';

interface EntryRow {
  id: string;
  summary: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  debit: string;
  credit: string;
}

export default function QuickEntryScreen() {
  const [voucherDate, setVoucherDate] = useState(new Date().toISOString().split('T')[0]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [entries, setEntries] = useState<EntryRow[]>([
    { id: '1', summary: '', accountId: '', accountCode: '', accountName: '', debit: '', credit: '' },
    { id: '2', summary: '', accountId: '', accountCode: '', accountName: '', debit: '', credit: '' },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAccountSelector, setShowAccountSelector] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);

  const addEntry = () => {
    setEntries([
      ...entries,
      {
        id: Date.now().toString(),
        summary: '',
        accountId: '',
        accountCode: '',
        accountName: '',
        debit: '',
        credit: '',
      },
    ]);
  };

  const removeEntry = (id: string) => {
    if (entries.length <= 2) {
      Alert.alert('提示', '至少需要两行分录');
      return;
    }
    setEntries(entries.filter((e) => e.id !== id));
  };

  const updateEntry = (id: string, field: keyof EntryRow, value: string) => {
    setEntries(
      entries.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  const openAccountSelector = (entryId: string) => {
    setCurrentEntryId(entryId);
    setShowAccountSelector(true);
  };

  const handleAccountSelect = (account: Account) => {
    if (currentEntryId) {
      setEntries(
        entries.map((e) =>
          e.id === currentEntryId
            ? {
                ...e,
                accountId: account.id,
                accountCode: account.code,
                accountName: account.name,
              }
            : e
        )
      );
    }
  };

  const calculateTotals = () => {
    let totalDebit = 0;
    let totalCredit = 0;

    entries.forEach((entry) => {
      totalDebit += parseFloat(entry.debit) || 0;
      totalCredit += parseFloat(entry.credit) || 0;
    });

    return { totalDebit, totalCredit, isBalanced: Math.abs(totalDebit - totalCredit) < 0.01 };
  };

  const handleSubmit = async () => {
    const { totalDebit, totalCredit, isBalanced } = calculateTotals();

    if (!isBalanced) {
      Alert.alert('错误', `借贷不平衡\n借方: ¥${totalDebit.toFixed(2)}\n贷方: ¥${totalCredit.toFixed(2)}`);
      return;
    }

    const validEntries = entries.filter((e) => e.accountId && (e.debit || e.credit));

    if (validEntries.length < 2) {
      Alert.alert('错误', '至少需要两行有效分录');
      return;
    }

    setIsSubmitting(true);

    try {
      await vouchersService.createVoucher({
        voucherDate,
        entries: validEntries.map((e) => ({
          accountId: e.accountId,
          summary: e.summary,
          debitAmount: parseFloat(e.debit) || undefined,
          creditAmount: parseFloat(e.credit) || undefined,
        })),
      });

      Alert.alert('成功', '凭证创建成功', [
        {
          text: '继续录入',
          onPress: () => {
            setEntries([
              { id: '1', summary: '', accountId: '', accountCode: '', accountName: '', debit: '', credit: '' },
              { id: '2', summary: '', accountId: '', accountCode: '', accountName: '', debit: '', credit: '' },
            ]);
          },
        },
        { text: '查看凭证', onPress: () => {} },
      ]);
    } catch (error) {
      Alert.alert('错误', '凭证创建失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDisplayDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    return `${year}年${parseInt(month)}月${parseInt(day)}日`;
  };

  const { totalDebit, totalCredit, isBalanced } = calculateTotals();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scrollView}>
        {/* Date Selection */}
        <View style={styles.dateContainer}>
          <Text style={styles.label}>凭证日期</Text>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color="#666" />
            <Text style={styles.dateText}>{formatDisplayDate(voucherDate)}</Text>
            <Ionicons name="chevron-down" size={16} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickActionBtn}>
            <Ionicons name="camera" size={24} color="#1890ff" />
            <Text style={styles.quickActionText}>拍照识别</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionBtn}>
            <Ionicons name="mic" size={24} color="#52c41a" />
            <Text style={styles.quickActionText}>语音录入</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionBtn}>
            <Ionicons name="copy" size={24} color="#722ed1" />
            <Text style={styles.quickActionText}>复制凭证</Text>
          </TouchableOpacity>
        </View>

        {/* Entry Rows */}
        <View style={styles.entriesContainer}>
          <View style={styles.entriesHeader}>
            <Text style={styles.entriesTitle}>分录明细</Text>
            <TouchableOpacity onPress={addEntry} style={styles.addButton}>
              <Ionicons name="add-circle" size={24} color="#1890ff" />
            </TouchableOpacity>
          </View>

          {entries.map((entry, index) => (
            <View key={entry.id} style={styles.entryRow}>
              <View style={styles.entryHeader}>
                <Text style={styles.entryIndex}>#{index + 1}</Text>
                {entries.length > 2 && (
                  <TouchableOpacity onPress={() => removeEntry(entry.id)}>
                    <Ionicons name="close-circle" size={20} color="#ff4d4f" />
                  </TouchableOpacity>
                )}
              </View>

              <TextInput
                style={styles.summaryInput}
                placeholder="摘要"
                placeholderTextColor="#999"
                value={entry.summary}
                onChangeText={(value) => updateEntry(entry.id, 'summary', value)}
              />

              <TouchableOpacity
                style={styles.accountInput}
                onPress={() => openAccountSelector(entry.id)}
              >
                {entry.accountName ? (
                  <View style={styles.accountDisplay}>
                    <Text style={styles.accountCodeText}>{entry.accountCode}</Text>
                    <Text style={styles.accountText}>{entry.accountName}</Text>
                  </View>
                ) : (
                  <Text style={styles.accountPlaceholder}>选择科目</Text>
                )}
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>

              <View style={styles.amountRow}>
                <View style={styles.amountInputContainer}>
                  <Text style={styles.amountLabel}>借</Text>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="0.00"
                    placeholderTextColor="#999"
                    value={entry.debit}
                    onChangeText={(value) => updateEntry(entry.id, 'debit', value)}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={styles.amountInputContainer}>
                  <Text style={styles.amountLabel}>贷</Text>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="0.00"
                    placeholderTextColor="#999"
                    value={entry.credit}
                    onChangeText={(value) => updateEntry(entry.id, 'credit', value)}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsContainer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>借方合计</Text>
            <Text style={styles.totalValue}>¥ {totalDebit.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>贷方合计</Text>
            <Text style={styles.totalValue}>¥ {totalCredit.toFixed(2)}</Text>
          </View>
          <View style={[styles.totalRow, styles.balanceRow]}>
            <Text style={styles.totalLabel}>差额</Text>
            <Text style={[styles.totalValue, !isBalanced && styles.unbalanced]}>
              ¥ {Math.abs(totalDebit - totalCredit).toFixed(2)}
            </Text>
            {isBalanced && (
              <Ionicons name="checkmark-circle" size={20} color="#52c41a" style={{ marginLeft: 8 }} />
            )}
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.submitContainer}>
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? '保存中...' : '保存凭证'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Account Selector Modal */}
      <AccountSelector
        visible={showAccountSelector}
        onClose={() => setShowAccountSelector(false)}
        onSelect={handleAccountSelect}
        selectedAccountId={
          currentEntryId
            ? entries.find((e) => e.id === currentEntryId)?.accountId
            : undefined
        }
      />

      {/* Date Picker Modal */}
      <DatePicker
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onSelect={setVoucherDate}
        selectedDate={voucherDate}
      />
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
  dateContainer: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
  },
  dateText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  quickActions: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  quickActionBtn: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
  },
  quickActionText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  entriesContainer: {
    backgroundColor: '#fff',
    padding: 16,
  },
  entriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  entriesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  addButton: {
    padding: 4,
  },
  entryRow: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryIndex: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1890ff',
  },
  summaryInput: {
    backgroundColor: '#fff',
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
    fontSize: 14,
    color: '#333',
  },
  accountInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
  },
  accountDisplay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountCodeText: {
    fontSize: 14,
    color: '#1890ff',
    fontWeight: '500',
    marginRight: 8,
  },
  accountText: {
    fontSize: 14,
    color: '#333',
  },
  accountPlaceholder: {
    fontSize: 14,
    color: '#999',
  },
  amountRow: {
    flexDirection: 'row',
  },
  amountInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
    padding: 10,
    marginRight: 8,
  },
  amountLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    textAlign: 'right',
  },
  totalsContainer: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 12,
    marginBottom: 80,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  balanceRow: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginTop: 8,
    paddingTop: 12,
  },
  totalLabel: {
    fontSize: 14,
    color: '#666',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  unbalanced: {
    color: '#ff4d4f',
  },
  submitContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  submitButton: {
    backgroundColor: '#1890ff',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
