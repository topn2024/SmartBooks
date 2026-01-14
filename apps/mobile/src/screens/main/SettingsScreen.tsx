import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useAuthStore } from '../../stores/authStore';
import { useUpdates } from '../../hooks/useUpdates';
import { RoleLabels } from '../../types';

interface SettingsItem {
  icon: string;
  title: string;
  value?: string | boolean;
  type?: 'switch' | 'link';
  onPress?: () => void;
  loading?: boolean;
  badge?: string;
}

interface SettingsGroup {
  title: string;
  items: SettingsItem[];
}

export default function SettingsScreen() {
  const { user, logout } = useAuthStore();
  const {
    updateInfo,
    checkForUpdate,
    downloadUpdate,
    applyUpdate,
    isChecking,
    isDownloading,
  } = useUpdates({
    checkOnMount: false,
    checkOnFocus: false,
    showUpdateAlert: false,
  });

  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  const handleLogout = () => {
    Alert.alert('退出登录', '确定要退出登录吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  const handleCheckUpdate = async () => {
    setIsCheckingUpdate(true);
    try {
      await checkForUpdate();

      if (!updateInfo.isAvailable) {
        Alert.alert('检查完成', '当前已是最新版本');
      }
    } catch (error) {
      Alert.alert('检查失败', '无法检查更新，请稍后重试');
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const handleUpdateAction = () => {
    if (updateInfo.isDownloaded) {
      Alert.alert('应用更新', '更新已下载完成，是否立即重启应用？', [
        { text: '稍后', style: 'cancel' },
        { text: '立即重启', onPress: applyUpdate },
      ]);
    } else if (updateInfo.isAvailable) {
      Alert.alert('下载更新', '发现新版本，是否立即下载？', [
        { text: '取消', style: 'cancel' },
        { text: '下载', onPress: downloadUpdate },
      ]);
    } else {
      handleCheckUpdate();
    }
  };

  const getUpdateStatus = (): string => {
    if (isCheckingUpdate || isChecking) return '检查中...';
    if (isDownloading) return '下载中...';
    if (updateInfo.isDownloaded) return '待更新';
    if (updateInfo.isAvailable) return '有新版本';
    return '检查更新';
  };

  const getUpdateBadge = (): string | undefined => {
    if (updateInfo.isDownloaded) return '!';
    if (updateInfo.isAvailable) return '1';
    return undefined;
  };

  const appVersion = Constants.expoConfig?.version || '1.0.0';
  const buildNumber = Constants.expoConfig?.ios?.buildNumber ||
                      Constants.expoConfig?.android?.versionCode?.toString() || '1';

  const settingsGroups: SettingsGroup[] = [
    {
      title: '账户设置',
      items: [
        {
          icon: 'person-outline',
          title: '个人信息',
          value: user?.name || user?.email,
          onPress: () => {},
        },
        {
          icon: 'shield-outline',
          title: '账户角色',
          value: user?.role ? RoleLabels[user.role] : '未知',
        },
        {
          icon: 'business-outline',
          title: '公司设置',
          value: '智慧记账演示公司',
          onPress: () => {},
        },
        {
          icon: 'key-outline',
          title: '修改密码',
          onPress: () => {},
        },
      ],
    },
    {
      title: '应用设置',
      items: [
        {
          icon: 'notifications-outline',
          title: '消息通知',
          type: 'switch',
          value: true,
        },
        {
          icon: 'moon-outline',
          title: '深色模式',
          type: 'switch',
          value: false,
        },
        {
          icon: 'language-outline',
          title: '语言',
          value: '简体中文',
          onPress: () => {},
        },
      ],
    },
    {
      title: '数据管理',
      items: [
        {
          icon: 'cloud-upload-outline',
          title: '数据备份',
          onPress: () => {},
        },
        {
          icon: 'cloud-download-outline',
          title: '数据恢复',
          onPress: () => {},
        },
        {
          icon: 'trash-outline',
          title: '清除缓存',
          value: '12.5 MB',
          onPress: () => {
            Alert.alert('清除缓存', '确定要清除缓存吗？', [
              { text: '取消', style: 'cancel' },
              { text: '确定', onPress: () => Alert.alert('提示', '缓存已清除') },
            ]);
          },
        },
      ],
    },
    {
      title: '关于',
      items: [
        {
          icon: 'refresh-outline',
          title: getUpdateStatus(),
          value: updateInfo.isAvailable ? '新版本可用' : undefined,
          onPress: handleUpdateAction,
          loading: isCheckingUpdate || isChecking || isDownloading,
          badge: getUpdateBadge(),
        },
        {
          icon: 'information-circle-outline',
          title: '关于 SmartBooks',
          onPress: () => {
            Alert.alert(
              'SmartBooks',
              `版本: ${appVersion} (${buildNumber})\n\n智能记账助手，让财务管理更简单。`,
              [{ text: '确定' }]
            );
          },
        },
        {
          icon: 'star-outline',
          title: '给个好评',
          onPress: () => {},
        },
        {
          icon: 'help-circle-outline',
          title: '帮助与反馈',
          onPress: () => {},
        },
        {
          icon: 'document-text-outline',
          title: '用户协议',
          onPress: () => {},
        },
        {
          icon: 'shield-checkmark-outline',
          title: '隐私政策',
          onPress: () => {},
        },
      ],
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* User Card */}
      <View style={styles.userCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.name || user?.email || 'U')[0].toUpperCase()}
          </Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user?.name || '用户'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          {user?.role && (
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{RoleLabels[user.role]}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity style={styles.editButton}>
          <Ionicons name="create-outline" size={20} color="#1890ff" />
        </TouchableOpacity>
      </View>

      {/* Settings Groups */}
      {settingsGroups.map((group, groupIndex) => (
        <View key={groupIndex} style={styles.settingsGroup}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          <View style={styles.settingsCard}>
            {group.items.map((item, itemIndex) => (
              <TouchableOpacity
                key={itemIndex}
                style={[
                  styles.settingsItem,
                  itemIndex < group.items.length - 1 && styles.settingsItemBorder,
                ]}
                onPress={item.onPress}
                disabled={item.type === 'switch' || item.loading}
              >
                <View style={styles.settingsItemLeft}>
                  <View style={styles.iconContainer}>
                    <Ionicons name={item.icon as any} size={22} color="#666" />
                    {item.badge && (
                      <View style={styles.iconBadge}>
                        <Text style={styles.iconBadgeText}>{item.badge}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.settingsItemTitle}>{item.title}</Text>
                </View>
                <View style={styles.settingsItemRight}>
                  {item.loading ? (
                    <ActivityIndicator size="small" color="#1890ff" />
                  ) : item.type === 'switch' ? (
                    <Switch
                      value={item.value as boolean}
                      onValueChange={() => {}}
                      trackColor={{ false: '#e0e0e0', true: '#1890ff' }}
                      thumbColor="#fff"
                    />
                  ) : (
                    <>
                      {item.value && (
                        <Text
                          style={[
                            styles.settingsItemValue,
                            item.badge && styles.settingsItemValueHighlight,
                          ]}
                        >
                          {item.value}
                        </Text>
                      )}
                      <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Version */}
      <Text style={styles.version}>版本 {appVersion} ({buildNumber})</Text>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#ff4d4f" />
        <Text style={styles.logoutText}>退出登录</Text>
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
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1890ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  userInfo: {
    flex: 1,
    marginLeft: 16,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#e6f7ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 6,
  },
  roleText: {
    fontSize: 12,
    color: '#1890ff',
  },
  editButton: {
    padding: 8,
  },
  settingsGroup: {
    marginBottom: 12,
  },
  groupTitle: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  settingsCard: {
    backgroundColor: '#fff',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  settingsItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    position: 'relative',
  },
  iconBadge: {
    position: 'absolute',
    top: -4,
    right: -6,
    backgroundColor: '#ff4d4f',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  settingsItemTitle: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  settingsItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingsItemValue: {
    fontSize: 14,
    color: '#999',
    marginRight: 4,
  },
  settingsItemValueHighlight: {
    color: '#52c41a',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    marginTop: 24,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 24,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ff4d4f',
  },
  logoutText: {
    fontSize: 16,
    color: '#ff4d4f',
    marginLeft: 8,
  },
});
