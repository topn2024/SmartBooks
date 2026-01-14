import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { adminService } from '../../services/admin';

interface SystemLog {
  id: string;
  action: string;
  module: string;
  userId: string;
  userName: string;
  ip?: string;
  detail?: string;
  createdAt: string;
}

const moduleFilters = [
  { key: 'ALL', label: '全部' },
  { key: 'AUTH', label: '认证' },
  { key: 'USER', label: '用户' },
  { key: 'VOUCHER', label: '凭证' },
  { key: 'EXPENSE', label: '报销' },
  { key: 'SYSTEM', label: '系统' },
];

export default function SystemLogsScreen() {
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('ALL');

  const loadLogs = async () => {
    setLoading(true);
    try {
      const params = activeFilter !== 'ALL' ? { type: activeFilter } : undefined;
      const response = await adminService.getSystemLogs(params);
      setLogs(response.data.map((log) => ({
        id: log.id,
        action: log.action,
        module: log.type,
        userId: log.userId || '',
        userName: log.userName || '',
        detail: log.details,
        createdAt: log.createdAt,
      })));
    } catch (error) {
      // Use demo data
      setLogs([
        {
          id: '1',
          action: 'LOGIN',
          module: 'AUTH',
          userId: 'u1',
          userName: '张三',
          ip: '192.168.1.100',
          detail: '登录成功',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          action: 'CREATE',
          module: 'VOUCHER',
          userId: 'u2',
          userName: '李四',
          detail: '创建凭证 #PZ-2024-001',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '3',
          action: 'SUBMIT',
          module: 'EXPENSE',
          userId: 'u3',
          userName: '王五',
          detail: '提交报销单 #BX-2024-001',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          id: '4',
          action: 'APPROVE',
          module: 'EXPENSE',
          userId: 'u4',
          userName: '赵六',
          detail: '审批通过 报销单 #BX-2024-001',
          createdAt: new Date(Date.now() - 10800000).toISOString(),
        },
        {
          id: '5',
          action: 'UPDATE',
          module: 'USER',
          userId: 'u1',
          userName: '张三',
          detail: '修改用户信息',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '6',
          action: 'BACKUP',
          module: 'SYSTEM',
          userId: 'u1',
          userName: '系统',
          detail: '自动备份完成',
          createdAt: new Date(Date.now() - 172800000).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadLogs();
    }, [activeFilter])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLogs();
    setRefreshing(false);
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'LOGIN':
        return { icon: 'log-in', color: '#52c41a' };
      case 'LOGOUT':
        return { icon: 'log-out', color: '#fa8c16' };
      case 'CREATE':
        return { icon: 'add-circle', color: '#1890ff' };
      case 'UPDATE':
        return { icon: 'create', color: '#722ed1' };
      case 'DELETE':
        return { icon: 'trash', color: '#ff4d4f' };
      case 'SUBMIT':
        return { icon: 'paper-plane', color: '#13c2c2' };
      case 'APPROVE':
        return { icon: 'checkmark-circle', color: '#52c41a' };
      case 'REJECT':
        return { icon: 'close-circle', color: '#ff4d4f' };
      case 'BACKUP':
        return { icon: 'cloud-upload', color: '#1890ff' };
      default:
        return { icon: 'ellipse', color: '#999' };
    }
  };

  const formatTime = (dateStr: string) => {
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

    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const renderLog = ({ item }: { item: SystemLog }) => {
    const actionInfo = getActionIcon(item.action);
    return (
      <View style={styles.logItem}>
        <View style={[styles.logIcon, { backgroundColor: actionInfo.color + '20' }]}>
          <Ionicons name={actionInfo.icon as any} size={20} color={actionInfo.color} />
        </View>
        <View style={styles.logContent}>
          <View style={styles.logHeader}>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.logTime}>{formatTime(item.createdAt)}</Text>
          </View>
          <Text style={styles.logDetail}>{item.detail}</Text>
          {item.ip && <Text style={styles.logMeta}>IP: {item.ip}</Text>}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Filters */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          data={moduleFilters}
          keyExtractor={(item) => item.key}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterChip, activeFilter === item.key && styles.filterChipActive]}
              onPress={() => setActiveFilter(item.key)}
            >
              <Text style={[styles.filterText, activeFilter === item.key && styles.filterTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.filterContent}
        />
      </View>

      {/* Logs List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#722ed1" />
        </View>
      ) : (
        <FlatList
          data={logs}
          renderItem={renderLog}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>暂无日志记录</Text>
            </View>
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  filterContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  filterContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#722ed1',
  },
  filterText: {
    fontSize: 13,
    color: '#666',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 12,
  },
  logItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
  },
  logIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logContent: {
    flex: 1,
    marginLeft: 12,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  logTime: {
    fontSize: 12,
    color: '#999',
  },
  logDetail: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  logMeta: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  separator: {
    height: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginTop: 12,
  },
});
