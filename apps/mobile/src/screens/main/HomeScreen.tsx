import React, { useEffect, useState, useCallback } from 'react';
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
import { dashboardService, DashboardStats, RecentActivity } from '../../services/dashboard';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [statsData, activitiesData] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRecentActivities(),
      ]);
      setStats(statsData);
      setActivities(activitiesData);
    } catch (error) {
      console.log('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load data when screen is focused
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
      title: '新建凭证',
      color: '#1890ff',
      onPress: () => navigation.navigate('QuickEntry' as never),
    },
    {
      icon: 'camera',
      title: '拍照记账',
      color: '#52c41a',
      onPress: () => navigation.navigate('QuickEntry' as never),
    },
    {
      icon: 'document-text',
      title: '凭证列表',
      color: '#722ed1',
      onPress: () => navigation.navigate('Vouchers' as never),
    },
    {
      icon: 'bar-chart',
      title: '财务报表',
      color: '#fa8c16',
      onPress: () => navigation.navigate('Reports' as never),
    },
  ];

  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'voucher_posted':
        return { name: 'checkmark-circle-outline', color: '#52c41a' };
      case 'voucher_voided':
        return { name: 'close-circle-outline', color: '#ff4d4f' };
      case 'voucher_updated':
        return { name: 'create-outline', color: '#fa8c16' };
      case 'voucher_created':
      default:
        return { name: 'document-text-outline', color: '#1890ff' };
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>欢迎回来</Text>
        <Text style={styles.userName}>{user?.name || user?.email}</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats?.voucherCount || 0}</Text>
          <Text style={styles.statLabel}>本月凭证</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats?.todayVouchers || 0}</Text>
          <Text style={styles.statLabel}>今日新增</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats?.accountCount || 0}</Text>
          <Text style={styles.statLabel}>科目数量</Text>
        </View>
      </View>

      {/* Current Period */}
      <View style={styles.periodCard}>
        <Ionicons name="calendar" size={24} color="#1890ff" />
        <View style={styles.periodInfo}>
          <Text style={styles.periodLabel}>当前会计期间</Text>
          <Text style={styles.periodValue}>{stats?.currentPeriod || '--'}</Text>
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
            </View>
            <Text style={styles.quickActionTitle}>{action.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Activity */}
      <Text style={styles.sectionTitle}>最近动态</Text>
      <View style={styles.activityList}>
        {activities.length > 0 ? (
          activities.map((activity) => {
            const icon = getActivityIcon(activity.type);
            return (
              <View key={activity.id} style={styles.activityItem}>
                <Ionicons name={icon.name as any} size={20} color={icon.color} />
                <Text style={styles.activityText}>{activity.title}</Text>
                <Text style={styles.activityTime}>{formatTimeAgo(activity.createdAt)}</Text>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyActivity}>
            <Ionicons name="document-text-outline" size={32} color="#ccc" />
            <Text style={styles.emptyActivityText}>暂无动态</Text>
          </View>
        )}
      </View>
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
    paddingTop: 10,
  },
  welcomeText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  userName: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    marginTop: -20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  periodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  periodInfo: {
    marginLeft: 12,
  },
  periodLabel: {
    fontSize: 12,
    color: '#666',
  },
  periodValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 16,
    marginTop: 16,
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
  activityList: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  activityText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
  },
  emptyActivity: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyActivityText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
});
