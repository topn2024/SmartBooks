import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { approvalService } from '../../services/approval';
import { ExpenseReport, ExpenseCategoryLabels } from '../../types';

const statusTabs = [
  { key: 'PENDING', label: '待审批' },
  { key: 'APPROVED', label: '已批准' },
  { key: 'REJECTED', label: '已拒绝' },
];

export default function ApprovalListScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const initialStatus = (route.params as any)?.status || 'PENDING';

  const [items, setItems] = useState<ExpenseReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState(initialStatus);
  const [selectedItem, setSelectedItem] = useState<ExpenseReport | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      let response;
      if (activeTab === 'PENDING') {
        response = await approvalService.getPendingApprovals();
      } else {
        response = await approvalService.getApprovedItems({ status: activeTab });
      }
      setItems(response.data);
    } catch (error) {
      console.log('Error loading approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [activeTab])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleApprove = (item: ExpenseReport) => {
    Alert.alert(
      '确认批准',
      `确定批准 ${item.employeeName} 的报销申请吗？\n金额: ¥${item.totalAmount.toLocaleString()}`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '批准',
          onPress: async () => {
            try {
              await approvalService.approveExpense(item.id);
              Alert.alert('成功', '已批准');
              loadData();
            } catch (error) {
              Alert.alert('错误', '操作失败，请重试');
            }
          },
        },
      ]
    );
  };

  const handleReject = (item: ExpenseReport) => {
    setSelectedItem(item);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      Alert.alert('提示', '请输入拒绝原因');
      return;
    }

    try {
      await approvalService.rejectExpense(selectedItem!.id, rejectReason.trim());
      setShowRejectModal(false);
      Alert.alert('成功', '已拒绝');
      loadData();
    } catch (error) {
      Alert.alert('错误', '操作失败，请重试');
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const renderItem = ({ item }: { item: ExpenseReport }) => (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.submitterInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.employeeName?.[0] || '?'}</Text>
          </View>
          <View>
            <Text style={styles.submitterName}>{item.employeeName}</Text>
            <Text style={styles.department}>{item.department || '未知部门'}</Text>
          </View>
        </View>
        <Text style={styles.submitTime}>{formatDate(item.submittedAt || item.createdAt)}</Text>
      </View>

      {/* Content */}
      <View style={styles.cardContent}>
        <Text style={styles.expenseTitle}>{item.title}</Text>
        <View style={styles.itemsList}>
          {item.items.slice(0, 3).map((expItem, idx) => (
            <Text key={idx} style={styles.itemText}>
              {ExpenseCategoryLabels[expItem.category]}: {expItem.description} ¥{expItem.amount}
            </Text>
          ))}
          {item.items.length > 3 && (
            <Text style={styles.moreItems}>还有 {item.items.length - 3} 项...</Text>
          )}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.cardFooter}>
        <Text style={styles.totalAmount}>¥ {item.totalAmount.toLocaleString()}</Text>

        {activeTab === 'PENDING' && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.rejectBtn]}
              onPress={() => handleReject(item)}
            >
              <Ionicons name="close" size={18} color="#ff4d4f" />
              <Text style={styles.rejectText}>拒绝</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.approveBtn]}
              onPress={() => handleApprove(item)}
            >
              <Ionicons name="checkmark" size={18} color="#fff" />
              <Text style={styles.approveText}>批准</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'APPROVED' && (
          <View style={styles.statusIndicator}>
            <Ionicons name="checkmark-circle" size={16} color="#52c41a" />
            <Text style={[styles.statusText, { color: '#52c41a' }]}>
              已批准 {item.approvedAt && formatDate(item.approvedAt)}
            </Text>
          </View>
        )}

        {activeTab === 'REJECTED' && (
          <View style={styles.statusIndicator}>
            <Ionicons name="close-circle" size={16} color="#ff4d4f" />
            <Text style={[styles.statusText, { color: '#ff4d4f' }]}>已拒绝</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {statusTabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1890ff" />
        </View>
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="checkmark-done-circle-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>
                {activeTab === 'PENDING' ? '暂无待审批项目' : '暂无记录'}
              </Text>
            </View>
          }
        />
      )}

      {/* Reject Modal */}
      <Modal
        visible={showRejectModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRejectModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>拒绝原因</Text>
            <TextInput
              style={styles.reasonInput}
              placeholder="请输入拒绝原因"
              placeholderTextColor="#999"
              value={rejectReason}
              onChangeText={setRejectReason}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setShowRejectModal(false)}
              >
                <Text style={styles.cancelBtnText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn]}
                onPress={confirmReject}
              >
                <Text style={styles.confirmBtnText}>确认拒绝</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#1890ff',
  },
  tabText: {
    fontSize: 15,
    color: '#666',
  },
  activeTabText: {
    color: '#1890ff',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  submitterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1890ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitterName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  department: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  submitTime: {
    fontSize: 12,
    color: '#999',
  },
  cardContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f5f5f5',
  },
  expenseTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  itemsList: {
    marginTop: 8,
  },
  itemText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  moreItems: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f5f5f5',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 8,
  },
  rejectBtn: {
    backgroundColor: '#fff2f0',
    borderWidth: 1,
    borderColor: '#ffccc7',
  },
  rejectText: {
    color: '#ff4d4f',
    fontSize: 14,
    marginLeft: 4,
  },
  approveBtn: {
    backgroundColor: '#52c41a',
  },
  approveText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 4,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  reasonInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 16,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelBtn: {
    backgroundColor: '#f5f5f5',
  },
  cancelBtnText: {
    color: '#666',
    fontSize: 15,
  },
  confirmBtn: {
    backgroundColor: '#ff4d4f',
  },
  confirmBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
});
