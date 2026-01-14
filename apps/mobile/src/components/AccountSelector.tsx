import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { accountsService } from '../services/accounts';
import { Account } from '../types';

interface AccountSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (account: Account) => void;
  selectedAccountId?: string;
}

export default function AccountSelector({
  visible,
  onClose,
  onSelect,
  selectedAccountId,
}: AccountSelectorProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (visible) {
      loadAccounts();
    }
  }, [visible]);

  useEffect(() => {
    if (searchText) {
      const filtered = accounts.filter(
        (a) =>
          a.code.toLowerCase().includes(searchText.toLowerCase()) ||
          a.name.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredAccounts(filtered);
    } else {
      setFilteredAccounts(accounts);
    }
  }, [searchText, accounts]);

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const data = await accountsService.getAccounts({ isActive: true });
      setAccounts(data);
      setFilteredAccounts(data);
    } catch (error) {
      console.log('Error loading accounts:', error);
      // Use mock data for demo
      const mockAccounts: Account[] = [
        { id: '1', companyId: 'demo', code: '1001', name: '库存现金', type: 'ASSET', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '2', companyId: 'demo', code: '1002', name: '银行存款', type: 'ASSET', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '3', companyId: 'demo', code: '1122', name: '应收账款', type: 'ASSET', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '4', companyId: 'demo', code: '1401', name: '原材料', type: 'ASSET', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '5', companyId: 'demo', code: '1403', name: '库存商品', type: 'ASSET', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '6', companyId: 'demo', code: '1601', name: '固定资产', type: 'ASSET', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '7', companyId: 'demo', code: '2001', name: '短期借款', type: 'LIABILITY', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '8', companyId: 'demo', code: '2202', name: '应付账款', type: 'LIABILITY', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '9', companyId: 'demo', code: '2211', name: '应付职工薪酬', type: 'LIABILITY', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '10', companyId: 'demo', code: '2221', name: '应交税费', type: 'LIABILITY', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '11', companyId: 'demo', code: '4001', name: '实收资本', type: 'EQUITY', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '12', companyId: 'demo', code: '4101', name: '资本公积', type: 'EQUITY', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '13', companyId: 'demo', code: '4103', name: '盈余公积', type: 'EQUITY', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '14', companyId: 'demo', code: '4104', name: '本年利润', type: 'EQUITY', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '15', companyId: 'demo', code: '5001', name: '主营业务收入', type: 'REVENUE', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '16', companyId: 'demo', code: '5051', name: '其他业务收入', type: 'REVENUE', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '17', companyId: 'demo', code: '5301', name: '营业外收入', type: 'REVENUE', level: 1, isActive: true, direction: 'CREDIT' },
        { id: '18', companyId: 'demo', code: '5401', name: '主营业务成本', type: 'EXPENSE', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '19', companyId: 'demo', code: '5402', name: '其他业务成本', type: 'EXPENSE', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '20', companyId: 'demo', code: '5601', name: '销售费用', type: 'EXPENSE', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '21', companyId: 'demo', code: '5602', name: '管理费用', type: 'EXPENSE', level: 1, isActive: true, direction: 'DEBIT' },
        { id: '22', companyId: 'demo', code: '5603', name: '财务费用', type: 'EXPENSE', level: 1, isActive: true, direction: 'DEBIT' },
      ];
      setAccounts(mockAccounts);
      setFilteredAccounts(mockAccounts);
    } finally {
      setLoading(false);
    }
  };

  const getAccountTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      ASSET: '资产类',
      LIABILITY: '负债类',
      EQUITY: '所有者权益类',
      REVENUE: '收入类',
      EXPENSE: '费用类',
      COST: '成本类',
    };
    return labels[type] || type;
  };

  const getAccountTypeColor = (type: string) => {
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

  const toggleType = (type: string) => {
    const newExpanded = new Set(expandedTypes);
    if (newExpanded.has(type)) {
      newExpanded.delete(type);
    } else {
      newExpanded.add(type);
    }
    setExpandedTypes(newExpanded);
  };

  const groupedAccounts = filteredAccounts.reduce((acc, account) => {
    const type = account.type;
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(account);
    return acc;
  }, {} as Record<string, Account[]>);

  const accountTypes = Object.keys(groupedAccounts);

  const handleSelect = (account: Account) => {
    onSelect(account);
    onClose();
    setSearchText('');
  };

  const renderAccountItem = (account: Account) => (
    <TouchableOpacity
      key={account.id}
      style={[
        styles.accountItem,
        selectedAccountId === account.id && styles.accountItemSelected,
      ]}
      onPress={() => handleSelect(account)}
    >
      <Text style={styles.accountCode}>{account.code}</Text>
      <Text style={styles.accountName}>{account.name}</Text>
      {selectedAccountId === account.id && (
        <Ionicons name="checkmark" size={20} color="#1890ff" />
      )}
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>选择科目</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={20} color="#999" />
            <TextInput
              style={styles.searchInput}
              placeholder="搜索科目代码或名称"
              placeholderTextColor="#999"
              value={searchText}
              onChangeText={setSearchText}
              autoCapitalize="none"
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText('')}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Account List */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1890ff" />
          </View>
        ) : searchText ? (
          <FlatList
            data={filteredAccounts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => renderAccountItem(item)}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={48} color="#ccc" />
                <Text style={styles.emptyText}>未找到匹配的科目</Text>
              </View>
            }
          />
        ) : (
          <FlatList
            data={accountTypes}
            keyExtractor={(type) => type}
            renderItem={({ item: type }) => (
              <View>
                <TouchableOpacity
                  style={styles.typeHeader}
                  onPress={() => toggleType(type)}
                >
                  <View style={styles.typeHeaderLeft}>
                    <View
                      style={[
                        styles.typeIndicator,
                        { backgroundColor: getAccountTypeColor(type) },
                      ]}
                    />
                    <Text style={styles.typeTitle}>{getAccountTypeLabel(type)}</Text>
                    <Text style={styles.typeCount}>({groupedAccounts[type].length})</Text>
                  </View>
                  <Ionicons
                    name={expandedTypes.has(type) ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#666"
                  />
                </TouchableOpacity>
                {expandedTypes.has(type) &&
                  groupedAccounts[type].map((account) => renderAccountItem(account))}
              </View>
            )}
            contentContainerStyle={styles.listContent}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  closeButton: {
    padding: 4,
    width: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  headerRight: {
    width: 40,
  },
  searchContainer: {
    padding: 12,
    backgroundColor: '#fff',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  typeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  typeHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIndicator: {
    width: 4,
    height: 16,
    borderRadius: 2,
    marginRight: 10,
  },
  typeTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  typeCount: {
    fontSize: 13,
    color: '#999',
    marginLeft: 6,
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    paddingLeft: 30,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  accountItemSelected: {
    backgroundColor: '#e6f7ff',
  },
  accountCode: {
    fontSize: 14,
    color: '#1890ff',
    fontWeight: '500',
    width: 60,
  },
  accountName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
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
