import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import ManagerHomeScreen from '../screens/manager/ManagerHomeScreen';
import ApprovalListScreen from '../screens/manager/ApprovalListScreen';
import SettingsScreen from '../screens/main/SettingsScreen';

export type ManagerTabParamList = {
  ManagerHome: undefined;
  ApprovalList: { status?: string };
  ExpenseStats: undefined;
  TeamOverview: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<ManagerTabParamList>();

export default function ManagerNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          switch (route.name) {
            case 'ManagerHome':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'ApprovalList':
              iconName = focused ? 'checkmark-done-circle' : 'checkmark-done-circle-outline';
              break;
            case 'Settings':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#1890ff',
        tabBarInactiveTintColor: '#999',
        headerShown: true,
        headerStyle: {
          backgroundColor: '#1890ff',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen
        name="ManagerHome"
        component={ManagerHomeScreen}
        options={{ title: '首页', headerTitle: '管理工作台' }}
      />
      <Tab.Screen
        name="ApprovalList"
        component={ApprovalListScreen}
        options={{ title: '审批', headerTitle: '审批列表' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: '我的', headerTitle: '个人中心' }}
      />
    </Tab.Navigator>
  );
}
