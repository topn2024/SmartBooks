import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { expenseService } from '../../services/expense';
import { ExpenseStatusLabels } from '../../types';

interface ExpenseStats {
  draft: number;
  pending: number;
  approved: number;
  rejected: number;
  totalAmount: number;
}

export default function EmployeeHomeScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<ExpenseStats>({
    draft: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    totalAmount: 0,
  });

  const loadData = async () => {
    try {
      const data = await expenseService.getMyStats();
      setStats(data);
    } catch (error) {
      console.log('Error loading stats:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const quickActions = [
    {
      icon: 'add-circle',
      title: '新建报销',
      color: '#1890ff',
      onPress: () => (navigation as any).navigate('ExpenseCreate'),
    },
    {
      icon: 'camera',
      title: '拍照报销',
      color: '#52c41a',
      onPress: () => (navigation as any).navigate('ExpenseCreate'),
    },
    {
      icon: 'document-text',
      title: '我的报销',
      color: '#722ed1',
      onPress: () => (navigation as any).navigate('ExpenseList'),
    },
    {
      icon: 'time',
      title: '审批进度',
      color: '#fa8c16',
      onPress: () => (navigation as any).navigate('ExpenseList', { status: 'PENDING' }),
    },
  ];

  const statusCards = [
    { key: 'draft', label: '草稿', value: stats.draft, color: '#999' },
    { key: 'pending', label: '待审批', value: stats.pending, color: '#faad14' },
    { key: 'approved', label: '已批准', value: stats.approved, color: '#52c41a' },
    { key: 'rejected', label: '被拒绝', value: stats.rejected, color: '#ff4d4f' },
  ];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <View style={styles.welcomeHeader}>
          <View>
            <Text style={styles.welcomeText}>欢迎回来</Text>
            <Text style={styles.userName}>{user?.name || user?.email}</Text>
          </View>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={() => (navigation as any).navigate('Settings')}
          >
            <Ionicons name="person-circle-outline" size={48} color="rgba(255,255,255,0.9)" />
          </TouchableOpacity>
        </View>
        <View style={styles.totalAmountCard}>
          <Text style={styles.totalLabel}>本月报销总额</Text>
          <Text style={styles.totalAmount}>¥ {stats.totalAmount.toLocaleString()}</Text>
        </View>
      </View>

      {/* Status Cards */}
      <View style={styles.statusCardsContainer}>
        {statusCards.map((card) => (
          <TouchableOpacity
            key={card.key}
            style={styles.statusCard}
            onPress={() => (navigation as any).navigate('ExpenseList', { status: card.key.toUpperCase() })}
          >
            <Text style={[styles.statusValue, { color: card.color }]}>{card.value}</Text>
            <Text style={styles.statusLabel}>{card.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>快捷操作</Text>
      <View style={styles.quickActionsGrid}>
        {quickActions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={styles.quickActionCard}
            onPress={action.onPress}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: action.color + '20' }]}>
              <Ionicons name={action.icon as any} size={28} color={action.color} />
            </View>
            <Text style={styles.quickActionTitle}>{action.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tips Section */}
      <Text style={styles.sectionTitle}>报销须知</Text>
      <View style={styles.tipsCard}>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={20} color="#52c41a" />
          <Text style={styles.tipText}>请在费用发生后7个工作日内提交报销</Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={20} color="#52c41a" />
          <Text style={styles.tipText}>单次报销金额超过5000元需总经理审批</Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={20} color="#52c41a" />
          <Text style={styles.tipText}>请确保发票真实有效并清晰可辨</Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={20} color="#52c41a" />
          <Text style={styles.tipText}>业务招待费需提前申请并注明事由</Text>
        </View>
      </View>

      {/* Help Section */}
      <TouchableOpacity style={styles.helpCard}>
        <View style={styles.helpContent}>
          <Ionicons name="help-circle-outline" size={24} color="#1890ff" />
          <View style={styles.helpText}>
            <Text style={styles.helpTitle}>需要帮助？</Text>
            <Text style={styles.helpDesc}>查看报销流程说明和常见问题</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  welcomeSection: {
    backgroundColor: '#1890ff',
    padding: 20,
    paddingBottom: 40,
  },
  welcomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  welcomeText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  userName: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 4,
  },
  avatarContainer: {
    padding: 4,
  },
  totalAmountCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  totalLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  totalAmount: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statusCardsContainer: {
    flexDirection: 'row',
    marginHorizontal: 12,
    marginTop: -20,
  },
  statusCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusValue: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  statusLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 12,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  quickActionCard: {
    width: '25%',
    alignItems: 'center',
    padding: 8,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionTitle: {
    fontSize: 12,
    color: '#333',
    marginTop: 8,
  },
  tipsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  tipText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 10,
    flex: 1,
  },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 24,
    borderRadius: 12,
    padding: 16,
  },
  helpContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helpText: {
    marginLeft: 12,
  },
  helpTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  helpDesc: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
});
