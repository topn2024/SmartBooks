import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { approvalService } from '../../services/approval';

const { width } = Dimensions.get('window');

interface ApprovalStats {
  pending: number;
  approvedToday: number;
  rejectedToday: number;
  totalThisMonth: number;
}

interface TeamSummary {
  totalAmount: number;
  byCategory: { category: string; amount: number }[];
  byDepartment: { department: string; amount: number }[];
}

export default function ManagerHomeScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<ApprovalStats>({
    pending: 0,
    approvedToday: 0,
    rejectedToday: 0,
    totalThisMonth: 0,
  });
  const [summary, setSummary] = useState<TeamSummary>({
    totalAmount: 0,
    byCategory: [],
    byDepartment: [],
  });

  const loadData = async () => {
    try {
      const [statsData, summaryData] = await Promise.all([
        approvalService.getApprovalStats(),
        approvalService.getTeamExpenseSummary(),
      ]);
      setStats(statsData);
      setSummary(summaryData);
    } catch (error) {
      console.log('Error loading data:', error);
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
      icon: 'checkmark-circle',
      title: '待审批',
      badge: stats.pending,
      color: '#ff4d4f',
      onPress: () => (navigation as any).navigate('ApprovalList', { status: 'PENDING' }),
    },
    {
      icon: 'checkmark-done-circle',
      title: '已审批',
      color: '#52c41a',
      onPress: () => (navigation as any).navigate('ApprovalList', { status: 'APPROVED' }),
    },
    {
      icon: 'stats-chart',
      title: '费用统计',
      color: '#1890ff',
      onPress: () => (navigation as any).navigate('ExpenseStats'),
    },
    {
      icon: 'people',
      title: '团队概览',
      color: '#722ed1',
      onPress: () => (navigation as any).navigate('TeamOverview'),
    },
  ];

  const maxCategoryAmount = Math.max(...summary.byCategory.map((c) => c.amount), 1);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.headerSection}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.welcomeText}>欢迎回来</Text>
            <Text style={styles.userName}>{user?.name || '管理者'}</Text>
          </View>
          <TouchableOpacity
            style={styles.notificationBtn}
            onPress={() => (navigation as any).navigate('ApprovalList', { status: 'PENDING' })}
          >
            <Ionicons name="notifications-outline" size={24} color="#fff" />
            {stats.pending > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{stats.pending > 9 ? '9+' : stats.pending}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Pending Card */}
        {stats.pending > 0 && (
          <TouchableOpacity
            style={styles.pendingCard}
            onPress={() => (navigation as any).navigate('ApprovalList', { status: 'PENDING' })}
          >
            <View style={styles.pendingIcon}>
              <Ionicons name="time" size={28} color="#ff4d4f" />
            </View>
            <View style={styles.pendingInfo}>
              <Text style={styles.pendingTitle}>
                您有 <Text style={styles.pendingCount}>{stats.pending}</Text> 项待审批
              </Text>
              <Text style={styles.pendingDesc}>点击查看详情</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ff4d4f" />
          </TouchableOpacity>
        )}
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.approvedToday}</Text>
          <Text style={styles.statLabel}>今日批准</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.rejectedToday}</Text>
          <Text style={styles.statLabel}>今日拒绝</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalThisMonth}</Text>
          <Text style={styles.statLabel}>本月处理</Text>
        </View>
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
              {action.badge && action.badge > 0 && (
                <View style={styles.actionBadge}>
                  <Text style={styles.actionBadgeText}>{action.badge}</Text>
                </View>
              )}
            </View>
            <Text style={styles.quickActionTitle}>{action.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Team Expense Summary */}
      <Text style={styles.sectionTitle}>本月费用分布</Text>
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTotal}>
            ¥ {summary.totalAmount.toLocaleString()}
          </Text>
          <Text style={styles.chartLabel}>团队总支出</Text>
        </View>

        {summary.byCategory.map((item, index) => (
          <View key={item.category} style={styles.chartBar}>
            <View style={styles.chartBarLabel}>
              <Text style={styles.chartBarText}>{item.category}</Text>
              <Text style={styles.chartBarAmount}>
                ¥{item.amount.toLocaleString()}
              </Text>
            </View>
            <View style={styles.chartBarTrack}>
              <View
                style={[
                  styles.chartBarFill,
                  {
                    width: `${(item.amount / maxCategoryAmount) * 100}%`,
                    backgroundColor: ['#1890ff', '#52c41a', '#722ed1', '#fa8c16', '#eb2f96', '#13c2c2'][index % 6],
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>

      {/* Department Summary */}
      <Text style={styles.sectionTitle}>部门费用排名</Text>
      <View style={styles.departmentCard}>
        {summary.byDepartment.map((dept, index) => (
          <View key={dept.department} style={styles.departmentItem}>
            <View style={styles.departmentRank}>
              <Text style={[
                styles.rankText,
                index < 3 && { color: ['#faad14', '#bfbfbf', '#d48806'][index] },
              ]}>
                {index + 1}
              </Text>
            </View>
            <Text style={styles.departmentName}>{dept.department}</Text>
            <Text style={styles.departmentAmount}>
              ¥{dept.amount.toLocaleString()}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerSection: {
    backgroundColor: '#1890ff',
    padding: 20,
    paddingBottom: 24,
  },
  headerTop: {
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
  notificationBtn: {
    padding: 8,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#ff4d4f',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  pendingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  pendingIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff2f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pendingInfo: {
    flex: 1,
    marginLeft: 12,
  },
  pendingTitle: {
    fontSize: 15,
    color: '#333',
  },
  pendingCount: {
    color: '#ff4d4f',
    fontWeight: 'bold',
    fontSize: 18,
  },
  pendingDesc: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    marginHorizontal: 12,
    marginTop: -12,
  },
  statCard: {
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
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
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
    position: 'relative',
  },
  actionBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ff4d4f',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  quickActionTitle: {
    fontSize: 12,
    color: '#333',
    marginTop: 8,
  },
  chartCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
  },
  chartHeader: {
    marginBottom: 16,
  },
  chartTotal: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  chartLabel: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  chartBar: {
    marginBottom: 12,
  },
  chartBarLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  chartBarText: {
    fontSize: 13,
    color: '#666',
  },
  chartBarAmount: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  chartBarTrack: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  chartBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  departmentCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 8,
  },
  departmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  departmentRank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#999',
  },
  departmentName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  departmentAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});
