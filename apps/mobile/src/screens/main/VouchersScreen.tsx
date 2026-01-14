import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { vouchersService } from '../../services/vouchers';
import { Voucher } from '../../types';

export default function VouchersScreen() {
  const navigation = useNavigation();
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadVouchers = async (reset = false) => {
    try {
      const currentPage = reset ? 1 : page;
      const response = await vouchersService.getVouchers({
        page: currentPage,
        limit: 20,
        keyword: searchText,
      });

      if (reset) {
        setVouchers(response.data);
        setPage(2);
      } else {
        setVouchers((prev) => [...prev, ...response.data]);
        setPage((prev) => prev + 1);
      }

      setHasMore(response.data.length === 20);
    } catch (error) {
      console.log('Error loading vouchers:', error);
      // Use mock data for demo
      setVouchers([
        {
          id: '1',
          companyId: 'demo',
          periodId: '1',
          voucherType: 'GENERAL',
          voucherNumber: '记-0125',
          voucherDate: '2026-01-14',
          attachmentCount: 2,
          status: 'POSTED',
          entries: [],
          createdAt: '2026-01-14T10:00:00Z',
        },
        {
          id: '2',
          companyId: 'demo',
          periodId: '1',
          voucherType: 'GENERAL',
          voucherNumber: '记-0124',
          voucherDate: '2026-01-13',
          attachmentCount: 1,
          status: 'POSTED',
          entries: [],
          createdAt: '2026-01-13T15:30:00Z',
        },
        {
          id: '3',
          companyId: 'demo',
          periodId: '1',
          voucherType: 'GENERAL',
          voucherNumber: '记-0123',
          voucherDate: '2026-01-13',
          attachmentCount: 0,
          status: 'DRAFT',
          entries: [],
          createdAt: '2026-01-13T09:00:00Z',
        },
      ]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  // Load on focus
  useFocusEffect(
    useCallback(() => {
      loadVouchers(true);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  // Reload when search text changes
  useEffect(() => {
    loadVouchers(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  const handleVoucherPress = (voucher: Voucher) => {
    (navigation as any).navigate('VoucherDetail', { voucherId: voucher.id });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadVouchers(true);
    setRefreshing(false);
  };

  const onEndReached = () => {
    if (!loading && hasMore) {
      loadVouchers();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'POSTED':
        return '#52c41a';
      case 'DRAFT':
        return '#faad14';
      case 'PENDING':
        return '#1890ff';
      case 'VOIDED':
        return '#ff4d4f';
      default:
        return '#999';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'POSTED':
        return '已过账';
      case 'DRAFT':
        return '草稿';
      case 'PENDING':
        return '待审核';
      case 'VOIDED':
        return '已作废';
      default:
        return status;
    }
  };

  const renderVoucherItem = ({ item }: { item: Voucher }) => (
    <TouchableOpacity style={styles.voucherCard} onPress={() => handleVoucherPress(item)}>
      <View style={styles.voucherHeader}>
        <View style={styles.voucherNumber}>
          <Ionicons name="document-text" size={20} color="#1890ff" />
          <Text style={styles.voucherNumberText}>{item.voucherNumber}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>

      <View style={styles.voucherBody}>
        <View style={styles.voucherInfo}>
          <Ionicons name="calendar-outline" size={14} color="#999" />
          <Text style={styles.voucherInfoText}>{item.voucherDate}</Text>
        </View>
        {item.attachmentCount > 0 && (
          <View style={styles.voucherInfo}>
            <Ionicons name="attach" size={14} color="#999" />
            <Text style={styles.voucherInfoText}>{item.attachmentCount} 附件</Text>
          </View>
        )}
      </View>

      <View style={styles.voucherFooter}>
        <Text style={styles.voucherAmount}>¥ 10,000.00</Text>
        <Ionicons name="chevron-forward" size={20} color="#999" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="搜索凭证号、摘要..."
            placeholderTextColor="#999"
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Voucher List */}
      {loading && vouchers.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1890ff" />
        </View>
      ) : (
        <FlatList
          data={vouchers}
          renderItem={renderVoucherItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>暂无凭证</Text>
            </View>
          }
          ListFooterComponent={
            hasMore && vouchers.length > 0 ? (
              <ActivityIndicator style={styles.loadMoreIndicator} color="#1890ff" />
            ) : null
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('QuickEntry' as never)}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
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
  listContent: {
    padding: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voucherCard: {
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
  voucherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voucherNumber: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  voucherNumberText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  voucherBody: {
    flexDirection: 'row',
    marginTop: 12,
  },
  voucherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  voucherInfoText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 4,
  },
  voucherFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  voucherAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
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
  loadMoreIndicator: {
    paddingVertical: 16,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1890ff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1890ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
});
