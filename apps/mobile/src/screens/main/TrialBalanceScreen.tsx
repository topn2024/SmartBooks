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
import { Ionicons } from '@expo/vector-icons';
import { reportsService, TrialBalanceItem } from '../../services/reports';

export default function TrialBalanceScreen() {
  const [data, setData] = useState<TrialBalanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [periodText, setPeriodText] = useState('');

  const loadData = async () => {
    try {
      const result = await reportsService.getTrialBalance();
      setData(result);

      // Set period text
      const now = new Date();
      setPeriodText(`${now.getFullYear()}年${now.getMonth() + 1}月`);
    } catch (error) {
      console.log('Error loading trial balance:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      ASSET: '#1890ff',
      LIABILITY: '#ff4d4f',
      EQUITY: '#722ed1',
      REVENUE: '#52c41a',
      EXPENSE: '#fa8c16',
      COST: '#13c2c2',
    };
    return colors[type] || '#999';
  };

  const formatAmount = (amount: number) => {
    if (amount === 0) return '-';
    return amount.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const calculateTotals = () => {
    return data.reduce(
      (acc, item) => ({
        openingDebit: acc.openingDebit + item.openingDebit,
        openingCredit: acc.openingCredit + item.openingCredit,
        periodDebit: acc.periodDebit + item.periodDebit,
        periodCredit: acc.periodCredit + item.periodCredit,
        closingDebit: acc.closingDebit + item.closingDebit,
        closingCredit: acc.closingCredit + item.closingCredit,
      }),
      {
        openingDebit: 0,
        openingCredit: 0,
        periodDebit: 0,
        periodCredit: 0,
        closingDebit: 0,
        closingCredit: 0,
      }
    );
  };

  const renderItem = ({ item }: { item: TrialBalanceItem }) => (
    <View style={styles.itemRow}>
      <View style={styles.accountInfo}>
        <View
          style={[styles.typeIndicator, { backgroundColor: getTypeColor(item.accountType) }]}
        />
        <View>
          <Text style={styles.accountCode}>{item.accountCode}</Text>
          <Text style={styles.accountName}>{item.accountName}</Text>
        </View>
      </View>
      <View style={styles.amountColumns}>
        <View style={styles.amountColumn}>
          <Text style={styles.amountText}>{formatAmount(item.openingDebit)}</Text>
          <Text style={styles.amountText}>{formatAmount(item.openingCredit)}</Text>
        </View>
        <View style={styles.amountColumn}>
          <Text style={styles.amountText}>{formatAmount(item.periodDebit)}</Text>
          <Text style={styles.amountText}>{formatAmount(item.periodCredit)}</Text>
        </View>
        <View style={styles.amountColumn}>
          <Text style={styles.amountText}>{formatAmount(item.closingDebit)}</Text>
          <Text style={styles.amountText}>{formatAmount(item.closingCredit)}</Text>
        </View>
      </View>
    </View>
  );

  const totals = calculateTotals();

  const renderHeader = () => (
    <View style={styles.headerRow}>
      <View style={styles.headerAccountInfo}>
        <Text style={styles.headerText}>科目</Text>
      </View>
      <View style={styles.headerAmountColumns}>
        <View style={styles.headerAmountColumn}>
          <Text style={styles.headerText}>期初余额</Text>
          <View style={styles.subHeaderRow}>
            <Text style={styles.subHeaderText}>借方</Text>
            <Text style={styles.subHeaderText}>贷方</Text>
          </View>
        </View>
        <View style={styles.headerAmountColumn}>
          <Text style={styles.headerText}>本期发生</Text>
          <View style={styles.subHeaderRow}>
            <Text style={styles.subHeaderText}>借方</Text>
            <Text style={styles.subHeaderText}>贷方</Text>
          </View>
        </View>
        <View style={styles.headerAmountColumn}>
          <Text style={styles.headerText}>期末余额</Text>
          <View style={styles.subHeaderRow}>
            <Text style={styles.subHeaderText}>借方</Text>
            <Text style={styles.subHeaderText}>贷方</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderFooter = () => (
    <View style={styles.footerRow}>
      <View style={styles.footerAccountInfo}>
        <Text style={styles.footerLabel}>合计</Text>
      </View>
      <View style={styles.amountColumns}>
        <View style={styles.amountColumn}>
          <Text style={styles.footerAmount}>{formatAmount(totals.openingDebit)}</Text>
          <Text style={styles.footerAmount}>{formatAmount(totals.openingCredit)}</Text>
        </View>
        <View style={styles.amountColumn}>
          <Text style={styles.footerAmount}>{formatAmount(totals.periodDebit)}</Text>
          <Text style={styles.footerAmount}>{formatAmount(totals.periodCredit)}</Text>
        </View>
        <View style={styles.amountColumn}>
          <Text style={styles.footerAmount}>{formatAmount(totals.closingDebit)}</Text>
          <Text style={styles.footerAmount}>{formatAmount(totals.closingCredit)}</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1890ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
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

      {/* Table */}
      {renderHeader()}

      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.accountId}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>暂无数据</Text>
          </View>
        }
        ListFooterComponent={data.length > 0 ? renderFooter : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  periodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  periodButton: {
    padding: 8,
  },
  periodDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  periodText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 4,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#fafafa',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerAccountInfo: {
    width: 100,
    justifyContent: 'center',
  },
  headerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  headerAmountColumns: {
    flex: 1,
    flexDirection: 'row',
  },
  headerAmountColumn: {
    flex: 1,
    alignItems: 'center',
  },
  subHeaderRow: {
    flexDirection: 'row',
    marginTop: 4,
    width: '100%',
  },
  subHeaderText: {
    flex: 1,
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  accountInfo: {
    width: 100,
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIndicator: {
    width: 3,
    height: 24,
    borderRadius: 2,
    marginRight: 8,
  },
  accountCode: {
    fontSize: 12,
    color: '#1890ff',
    fontWeight: '500',
  },
  accountName: {
    fontSize: 12,
    color: '#333',
    marginTop: 2,
  },
  amountColumns: {
    flex: 1,
    flexDirection: 'row',
  },
  amountColumn: {
    flex: 1,
  },
  amountText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'right',
    paddingHorizontal: 4,
    lineHeight: 18,
  },
  footerRow: {
    flexDirection: 'row',
    backgroundColor: '#fafafa',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderTopWidth: 2,
    borderTopColor: '#333',
    marginTop: 4,
  },
  footerAccountInfo: {
    width: 100,
    justifyContent: 'center',
  },
  footerLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  footerAmount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
    paddingHorizontal: 4,
    lineHeight: 18,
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
