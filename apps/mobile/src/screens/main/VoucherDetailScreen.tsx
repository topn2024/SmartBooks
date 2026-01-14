import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { vouchersService } from '../../services/vouchers';
import { Voucher, VoucherEntry } from '../../types';

type VoucherDetailRouteProp = RouteProp<{ VoucherDetail: { voucherId: string } }, 'VoucherDetail'>;

export default function VoucherDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<VoucherDetailRouteProp>();
  const { voucherId } = route.params;

  const [voucher, setVoucher] = useState<Voucher | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVoucher();
  }, [voucherId]);

  const loadVoucher = async () => {
    setLoading(true);
    try {
      const data = await vouchersService.getVoucher(voucherId);
      setVoucher(data);
    } catch (error) {
      console.log('Error loading voucher:', error);
      // Mock data for demo
      setVoucher({
        id: voucherId,
        companyId: 'demo',
        periodId: '1',
        voucherType: 'GENERAL',
        voucherNumber: '记-0125',
        voucherDate: '2026-01-14',
        attachmentCount: 2,
        status: 'POSTED',
        entries: [
          {
            id: '1',
            voucherId,
            accountId: '1',
            accountCode: '1002',
            accountName: '银行存款',
            summary: '收到客户货款',
            debitAmount: 50000,
            creditAmount: 0,
            sequence: 1,
          },
          {
            id: '2',
            voucherId,
            accountId: '2',
            accountCode: '1122',
            accountName: '应收账款',
            summary: '收到客户货款',
            debitAmount: 0,
            creditAmount: 50000,
            sequence: 2,
          },
        ],
        createdAt: '2026-01-14T10:00:00Z',
        createdBy: 'admin',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'POSTED':
        return '#52c41a';
      case 'DRAFT':
        return '#faad14';
      case 'PENDING':
        return '#1890ff';
      case 'VOIDED':
        return '#ff4d4f';
      default:
        return '#999';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'POSTED':
        return '已过账';
      case 'DRAFT':
        return '草稿';
      case 'PENDING':
        return '待审核';
      case 'VOIDED':
        return '已作废';
      default:
        return status;
    }
  };

  const handlePost = async () => {
    Alert.alert('确认过账', '确定要过账此凭证吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        onPress: async () => {
          try {
            await vouchersService.postVoucher(voucherId);
            loadVoucher();
            Alert.alert('成功', '凭证已过账');
          } catch (error) {
            Alert.alert('错误', '过账失败，请重试');
          }
        },
      },
    ]);
  };

  const handleUnpost = async () => {
    Alert.alert('确认反过账', '确定要反过账此凭证吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        onPress: async () => {
          try {
            await vouchersService.unpostVoucher(voucherId);
            loadVoucher();
            Alert.alert('成功', '凭证已反过账');
          } catch (error) {
            Alert.alert('错误', '反过账失败，请重试');
          }
        },
      },
    ]);
  };

  const handleDelete = async () => {
    Alert.alert('确认删除', '确定要删除此凭证吗？此操作不可恢复。', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          try {
            await vouchersService.deleteVoucher(voucherId);
            Alert.alert('成功', '凭证已删除');
            navigation.goBack();
          } catch (error) {
            Alert.alert('错误', '删除失败，请重试');
          }
        },
      },
    ]);
  };

  const calculateTotals = () => {
    if (!voucher?.entries) return { debit: 0, credit: 0 };
    return voucher.entries.reduce(
      (acc, entry) => ({
        debit: acc.debit + (entry.debitAmount || 0),
        credit: acc.credit + (entry.creditAmount || 0),
      }),
      { debit: 0, credit: 0 }
    );
  };

  const formatAmount = (amount: number) => {
    return amount.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1890ff" />
      </View>
    );
  }

  if (!voucher) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#ff4d4f" />
        <Text style={styles.errorText}>凭证不存在或已被删除</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>返回</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const totals = calculateTotals();

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header Info */}
        <View style={styles.headerCard}>
          <View style={styles.headerRow}>
            <Text style={styles.voucherNumber}>{voucher.voucherNumber}</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(voucher.status) + '20' },
              ]}
            >
              <Text style={[styles.statusText, { color: getStatusColor(voucher.status) }]}>
                {getStatusText(voucher.status)}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.infoText}>{voucher.voucherDate}</Text>
            </View>
            {voucher.attachmentCount > 0 && (
              <View style={styles.infoItem}>
                <Ionicons name="attach" size={16} color="#666" />
                <Text style={styles.infoText}>{voucher.attachmentCount} 附件</Text>
              </View>
            )}
          </View>
        </View>

        {/* Entries */}
        <View style={styles.entriesCard}>
          <Text style={styles.sectionTitle}>分录明细</Text>

          {/* Header Row */}
          <View style={styles.entryHeaderRow}>
            <Text style={[styles.entryHeaderText, styles.col1]}>科目</Text>
            <Text style={[styles.entryHeaderText, styles.col2]}>借方</Text>
            <Text style={[styles.entryHeaderText, styles.col3]}>贷方</Text>
          </View>

          {voucher.entries?.map((entry, index) => (
            <View key={entry.id} style={styles.entryRow}>
              <View style={styles.col1}>
                <Text style={styles.accountCode}>{entry.accountCode}</Text>
                <Text style={styles.accountName}>{entry.accountName}</Text>
                {entry.summary && (
                  <Text style={styles.entrySummary}>{entry.summary}</Text>
                )}
              </View>
              <Text style={[styles.amountText, styles.col2]}>
                {entry.debitAmount ? formatAmount(entry.debitAmount) : ''}
              </Text>
              <Text style={[styles.amountText, styles.col3]}>
                {entry.creditAmount ? formatAmount(entry.creditAmount) : ''}
              </Text>
            </View>
          ))}

          {/* Totals Row */}
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, styles.col1]}>合计</Text>
            <Text style={[styles.totalAmount, styles.col2]}>{formatAmount(totals.debit)}</Text>
            <Text style={[styles.totalAmount, styles.col3]}>{formatAmount(totals.credit)}</Text>
          </View>
        </View>

        {/* Meta Info */}
        <View style={styles.metaCard}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>制单人</Text>
            <Text style={styles.metaValue}>{voucher.createdBy || '-'}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>制单时间</Text>
            <Text style={styles.metaValue}>
              {new Date(voucher.createdAt).toLocaleString('zh-CN')}
            </Text>
          </View>
          {voucher.updatedAt && (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>最后修改</Text>
              <Text style={styles.metaValue}>
                {new Date(voucher.updatedAt).toLocaleString('zh-CN')}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionBar}>
        {voucher.status === 'DRAFT' && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={handleDelete}
            >
              <Ionicons name="trash-outline" size={20} color="#ff4d4f" />
              <Text style={[styles.actionButtonText, { color: '#ff4d4f' }]}>删除</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => {}}
            >
              <Ionicons name="create-outline" size={20} color="#1890ff" />
              <Text style={[styles.actionButtonText, { color: '#1890ff' }]}>编辑</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.postButton]}
              onPress={handlePost}
            >
              <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
              <Text style={[styles.actionButtonText, { color: '#fff' }]}>过账</Text>
            </TouchableOpacity>
          </>
        )}
        {voucher.status === 'POSTED' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.unpostButton]}
            onPress={handleUnpost}
          >
            <Ionicons name="arrow-undo-outline" size={20} color="#fa8c16" />
            <Text style={[styles.actionButtonText, { color: '#fa8c16' }]}>反过账</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  backButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#1890ff',
    borderRadius: 6,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  headerCard: {
    backgroundColor: '#fff',
    margin: 12,
    padding: 16,
    borderRadius: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voucherNumber: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  entriesCard: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    padding: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  entryHeaderRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  entryHeaderText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
  col1: {
    flex: 2,
  },
  col2: {
    flex: 1,
    textAlign: 'right',
  },
  col3: {
    flex: 1,
    textAlign: 'right',
  },
  entryRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  accountCode: {
    fontSize: 14,
    color: '#1890ff',
    fontWeight: '500',
  },
  accountName: {
    fontSize: 14,
    color: '#333',
    marginTop: 2,
  },
  entrySummary: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  amountText: {
    fontSize: 14,
    color: '#333',
  },
  totalRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    marginTop: 4,
    borderTopWidth: 2,
    borderTopColor: '#333',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  totalAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
  },
  metaCard: {
    backgroundColor: '#fff',
    margin: 12,
    padding: 16,
    borderRadius: 12,
    marginBottom: 80,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  metaLabel: {
    fontSize: 14,
    color: '#666',
  },
  metaValue: {
    fontSize: 14,
    color: '#333',
  },
  actionBar: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  deleteButton: {
    backgroundColor: '#fff2f0',
    borderWidth: 1,
    borderColor: '#ffccc7',
  },
  editButton: {
    backgroundColor: '#e6f7ff',
    borderWidth: 1,
    borderColor: '#91d5ff',
  },
  postButton: {
    backgroundColor: '#52c41a',
  },
  unpostButton: {
    backgroundColor: '#fff7e6',
    borderWidth: 1,
    borderColor: '#ffd591',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
});
