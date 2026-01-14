import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import EmployeeHomeScreen from '../screens/employee/EmployeeHomeScreen';
import ExpenseListScreen from '../screens/employee/ExpenseListScreen';
import ExpenseCreateScreen from '../screens/employee/ExpenseCreateScreen';
import SettingsScreen from '../screens/main/SettingsScreen';

export type EmployeeTabParamList = {
  EmployeeHome: undefined;
  ExpenseList: undefined;
  ExpenseCreate: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<EmployeeTabParamList>();

export default function EmployeeNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          switch (route.name) {
            case 'EmployeeHome':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'ExpenseList':
              iconName = focused ? 'receipt' : 'receipt-outline';
              break;
            case 'ExpenseCreate':
              iconName = focused ? 'add-circle' : 'add-circle-outline';
              break;
            case 'Settings':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#52c41a',
        tabBarInactiveTintColor: '#999',
        headerShown: true,
        headerStyle: {
          backgroundColor: '#52c41a',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen
        name="EmployeeHome"
        component={EmployeeHomeScreen}
        options={{ title: '首页', headerTitle: '我的报销' }}
      />
      <Tab.Screen
        name="ExpenseList"
        component={ExpenseListScreen}
        options={{ title: '报销单', headerTitle: '报销记录' }}
      />
      <Tab.Screen
        name="ExpenseCreate"
        component={ExpenseCreateScreen}
        options={{ title: '新建', headerTitle: '新建报销' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: '我的', headerTitle: '个人中心' }}
      />
    </Tab.Navigator>
  );
}
