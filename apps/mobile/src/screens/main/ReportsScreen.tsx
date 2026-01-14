import React, { useState, useEffect, useCallback } from 'react';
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
import { reportsService } from '../../services/reports';

interface ReportItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  color: string;
  screen?: string;
}

const reports: ReportItem[] = [
  {
    id: 'trial-balance',
    icon: 'calculator',
    title: '科目余额表',
    description: '查看各科目期初、本期、期末余额',
    color: '#1890ff',
    screen: 'TrialBalance',
  },
  {
    id: 'balance-sheet',
    icon: 'document-text',
    title: '资产负债表',
    description: '反映企业资产、负债和所有者权益',
    color: '#52c41a',
  },
  {
    id: 'income-statement',
    icon: 'trending-up',
    title: '利润表',
    description: '反映企业一定期间的经营成果',
    color: '#722ed1',
  },
  {
    id: 'ledger',
    icon: 'book',
    title: '明细账',
    description: '查看科目明细发生情况',
    color: '#fa8c16',
  },
  {
    id: 'cash-flow',
    icon: 'cash',
    title: '现金流量表',
    description: '反映企业现金及等价物的流入流出',
    color: '#13c2c2',
  },
  {
    id: 'voucher-summary',
    icon: 'list',
    title: '凭证汇总表',
    description: '按科目汇总本期凭证发生额',
    color: '#eb2f96',
  },
];

interface QuickStats {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
}

export default function ReportsScreen() {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [periodText, setPeriodText] = useState('');
  const [stats, setStats] = useState<QuickStats>({
    totalIncome: 0,
    totalExpense: 0,
    netProfit: 0,
  });

  const loadData = async () => {
    try {
      const quickStats = await reportsService.getQuickStats();
      setStats(quickStats);

      const now = new Date();
      setPeriodText(`${now.getFullYear()}年${now.getMonth() + 1}月`);
    } catch (error) {
      console.log('Error loading report data:', error);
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

  const handleReportPress = (report: ReportItem) => {
    if (report.screen) {
      navigation.navigate(report.screen as never);
    } else {
      // Show coming soon message
      console.log('Coming soon:', report.id);
    }
  };

  const formatAmount = (amount: number) => {
    return amount.toLocaleString('zh-CN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Period Selector */}
      <View style={styles.periodSelector}>
        <TouchableOpacity style={styles.periodButton}>
          <Ionicons name="chevron-back" size={20} color="#666" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.periodDisplay}>
          <Text style={styles.periodText}>{periodText}</Text>
          <Ionicons name="chevron-down" size={16} color="#666" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.periodButton}>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>本期收入</Text>
          <Text style={[styles.statValue, { color: '#52c41a' }]}>
            ¥ {formatAmount(stats.totalIncome)}
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>本期支出</Text>
          <Text style={[styles.statValue, { color: '#ff4d4f' }]}>
            ¥ {formatAmount(stats.totalExpense)}
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>本期利润</Text>
          <Text style={[styles.statValue, { color: '#1890ff' }]}>
            ¥ {formatAmount(stats.netProfit)}
          </Text>
        </View>
      </View>

      {/* Reports List */}
      <View style={styles.reportsContainer}>
        <Text style={styles.sectionTitle}>财务报表</Text>

        {reports.map((report) => (
          <TouchableOpacity
            key={report.id}
            style={styles.reportCard}
            onPress={() => handleReportPress(report)}
          >
            <View style={[styles.reportIcon, { backgroundColor: report.color + '20' }]}>
              <Ionicons name={report.icon as any} size={24} color={report.color} />
            </View>
            <View style={styles.reportInfo}>
              <Text style={styles.reportTitle}>{report.title}</Text>
              <Text style={styles.reportDescription}>{report.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Export Section */}
      <View style={styles.exportSection}>
        <Text style={styles.sectionTitle}>数据导出</Text>
        <View style={styles.exportButtons}>
          <TouchableOpacity style={styles.exportButton}>
            <Ionicons name="download-outline" size={20} color="#1890ff" />
            <Text style={styles.exportButtonText}>导出Excel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.exportButton}>
            <Ionicons name="document-outline" size={20} color="#722ed1" />
            <Text style={styles.exportButtonText}>导出PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.exportButton}>
            <Ionicons name="print-outline" size={20} color="#fa8c16" />
            <Text style={styles.exportButtonText}>打印报表</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  periodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 16,
  },
  periodButton: {
    padding: 8,
  },
  periodDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  periodText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginRight: 4,
  },
  quickStats: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#f0f0f0',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  reportsContainer: {
    marginTop: 12,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginTop: 8,
  },
  reportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  reportIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportInfo: {
    flex: 1,
    marginLeft: 12,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  reportDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  exportSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  exportButtons: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 8,
  },
  exportButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  exportButtonText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 6,
  },
});
