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
import { adminService } from '../../services/admin';
import { SystemStats } from '../../types';

export default function AdminHomeScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalVouchers: 0,
    pendingApprovals: 0,
    pendingExpenses: 0,
  });

  const loadData = async () => {
    try {
      const data = await adminService.getSystemStats();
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

  const menuItems = [
    {
      section: '用户管理',
      items: [
        {
          icon: 'people',
          title: '用户列表',
          desc: `共 ${stats.totalUsers} 位用户`,
          color: '#1890ff',
          onPress: () => (navigation as any).navigate('UserList'),
        },
        {
          icon: 'person-add',
          title: '添加用户',
          desc: '创建新用户账号',
          color: '#52c41a',
          onPress: () => (navigation as any).navigate('UserCreate'),
        },
        {
          icon: 'shield-checkmark',
          title: '权限管理',
          desc: '管理用户角色权限',
          color: '#722ed1',
          onPress: () => {},
        },
      ],
    },
    {
      section: '系统设置',
      items: [
        {
          icon: 'business',
          title: '企业信息',
          desc: '公司名称、税号等',
          color: '#fa8c16',
          onPress: () => (navigation as any).navigate('CompanySettings'),
        },
        {
          icon: 'calendar',
          title: '会计期间',
          desc: '会计年度设置',
          color: '#13c2c2',
          onPress: () => {},
        },
        {
          icon: 'git-branch',
          title: '审批流程',
          desc: '配置审批规则',
          color: '#eb2f96',
          onPress: () => {},
        },
      ],
    },
    {
      section: '系统监控',
      items: [
        {
          icon: 'analytics',
          title: '系统日志',
          desc: '查看操作记录',
          color: '#666',
          onPress: () => (navigation as any).navigate('SystemLogs'),
        },
        {
          icon: 'server',
          title: '数据备份',
          desc: '备份与恢复',
          color: '#1890ff',
          onPress: () => {},
        },
      ],
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>系统管理</Text>
          <Text style={styles.userName}>{user?.name || '管理员'}</Text>
        </View>
        <TouchableOpacity style={styles.settingsBtn}>
          <Ionicons name="settings-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: '#e6f7ff' }]}>
          <Ionicons name="people" size={24} color="#1890ff" />
          <Text style={styles.statValue}>{stats.totalUsers}</Text>
          <Text style={styles.statLabel}>总用户数</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#f6ffed' }]}>
          <Ionicons name="person" size={24} color="#52c41a" />
          <Text style={styles.statValue}>{stats.activeUsers}</Text>
          <Text style={styles.statLabel}>活跃用户</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#fff7e6' }]}>
          <Ionicons name="document-text" size={24} color="#fa8c16" />
          <Text style={styles.statValue}>{stats.totalVouchers}</Text>
          <Text style={styles.statLabel}>凭证总数</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#fff2f0' }]}>
          <Ionicons name="time" size={24} color="#ff4d4f" />
          <Text style={styles.statValue}>{stats.pendingExpenses}</Text>
          <Text style={styles.statLabel}>待处理</Text>
        </View>
      </View>

      {/* Menu Sections */}
      {menuItems.map((section) => (
        <View key={section.section} style={styles.menuSection}>
          <Text style={styles.sectionTitle}>{section.section}</Text>
          <View style={styles.menuCard}>
            {section.items.map((item, index) => (
              <TouchableOpacity
                key={item.title}
                style={[
                  styles.menuItem,
                  index < section.items.length - 1 && styles.menuItemBorder,
                ]}
                onPress={item.onPress}
              >
                <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
                  <Ionicons name={item.icon as any} size={22} color={item.color} />
                </View>
                <View style={styles.menuContent}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuDesc}>{item.desc}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickActionBtn}>
          <Ionicons name="download-outline" size={20} color="#1890ff" />
          <Text style={styles.quickActionText}>导出数据</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickActionBtn}>
          <Ionicons name="refresh-outline" size={20} color="#52c41a" />
          <Text style={styles.quickActionText}>同步数据</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickActionBtn}>
          <Ionicons name="help-circle-outline" size={20} color="#722ed1" />
          <Text style={styles.quickActionText}>帮助文档</Text>
        </TouchableOpacity>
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
  header: {
    backgroundColor: '#722ed1',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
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
  settingsBtn: {
    padding: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    marginTop: -12,
  },
  statCard: {
    width: '48%',
    margin: '1%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  menuSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  menuCard: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    flex: 1,
    marginLeft: 12,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  menuDesc: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 16,
    borderRadius: 12,
    padding: 8,
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  quickActionText: {
    fontSize: 13,
    color: '#333',
    marginLeft: 6,
  },
});
