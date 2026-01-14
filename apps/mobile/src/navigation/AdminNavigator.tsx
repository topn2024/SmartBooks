import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import AdminHomeScreen from '../screens/admin/AdminHomeScreen';
import UserListScreen from '../screens/admin/UserListScreen';
import SettingsScreen from '../screens/main/SettingsScreen';

export type AdminTabParamList = {
  AdminHome: undefined;
  UserList: undefined;
  UserCreate: undefined;
  CompanySettings: undefined;
  SystemLogs: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<AdminTabParamList>();

export default function AdminNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          switch (route.name) {
            case 'AdminHome':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'UserList':
              iconName = focused ? 'people' : 'people-outline';
              break;
            case 'Settings':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#722ed1',
        tabBarInactiveTintColor: '#999',
        headerShown: true,
        headerStyle: {
          backgroundColor: '#722ed1',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen
        name="AdminHome"
        component={AdminHomeScreen}
        options={{ title: '首页', headerTitle: '系统管理' }}
      />
      <Tab.Screen
        name="UserList"
        component={UserListScreen}
        options={{ title: '用户', headerTitle: '用户管理' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: '设置', headerTitle: '系统设置' }}
      />
    </Tab.Navigator>
  );
}
