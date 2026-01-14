import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { RootStackParamList } from './types';
import { useAuthStore } from '../stores/authStore';
import { UserRole } from '../types';

// Auth
import AuthNavigator from './AuthNavigator';

// Role-based navigators
import MainNavigator from './MainNavigator'; // Accountant
import EmployeeNavigator from './EmployeeNavigator';
import ManagerNavigator from './ManagerNavigator';
import AdminNavigator from './AdminNavigator';

// Shared screens
import VoucherDetailScreen from '../screens/main/VoucherDetailScreen';
import TrialBalanceScreen from '../screens/main/TrialBalanceScreen';

// Admin screens
import UserCreateScreen from '../screens/admin/UserCreateScreen';
import CompanySettingsScreen from '../screens/admin/CompanySettingsScreen';
import SystemLogsScreen from '../screens/admin/SystemLogsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Get the appropriate navigator based on user role
function getRoleNavigator(role: UserRole) {
  switch (role) {
    case 'ADMIN':
      return AdminNavigator;
    case 'MANAGER':
      return ManagerNavigator;
    case 'EMPLOYEE':
      return EmployeeNavigator;
    case 'ACCOUNTANT':
    default:
      return MainNavigator;
  }
}

// Get the primary color based on role
function getRoleColor(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return '#722ed1';
    case 'MANAGER':
      return '#1890ff';
    case 'EMPLOYEE':
      return '#52c41a';
    case 'ACCOUNTANT':
    default:
      return '#1890ff';
  }
}

export default function RootNavigator() {
  const { isAuthenticated, isLoading, checkAuth, user } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1890ff" />
      </View>
    );
  }

  const userRole = user?.role || 'ACCOUNTANT';
  const RoleNavigator = getRoleNavigator(userRole);
  const roleColor = getRoleColor(userRole);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          {/* Main role-based navigator */}
          <Stack.Screen name="Main" component={RoleNavigator} />

          {/* Shared screens for Accountant */}
          <Stack.Screen
            name="VoucherDetail"
            component={VoucherDetailScreen}
            options={{
              headerShown: true,
              headerTitle: '凭证详情',
              headerStyle: { backgroundColor: roleColor },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: '600' },
              presentation: 'card',
            }}
          />
          <Stack.Screen
            name="TrialBalance"
            component={TrialBalanceScreen}
            options={{
              headerShown: true,
              headerTitle: '科目余额表',
              headerStyle: { backgroundColor: roleColor },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: '600' },
              presentation: 'card',
            }}
          />

          {/* Admin screens */}
          <Stack.Screen
            name="UserCreate"
            component={UserCreateScreen}
            options={{
              headerShown: true,
              headerTitle: '添加用户',
              headerStyle: { backgroundColor: '#722ed1' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: '600' },
              presentation: 'card',
            }}
          />
          <Stack.Screen
            name="CompanySettings"
            component={CompanySettingsScreen}
            options={{
              headerShown: true,
              headerTitle: '企业信息',
              headerStyle: { backgroundColor: '#722ed1' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: '600' },
              presentation: 'card',
            }}
          />
          <Stack.Screen
            name="SystemLogs"
            component={SystemLogsScreen}
            options={{
              headerShown: true,
              headerTitle: '系统日志',
              headerStyle: { backgroundColor: '#722ed1' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: '600' },
              presentation: 'card',
            }}
          />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
