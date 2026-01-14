import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { expenseService } from '../../services/expense';
import { ExpenseCategory, ExpenseCategoryLabels } from '../../types';
import DatePicker from '../../components/DatePicker';

interface ExpenseItemInput {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: string;
  date: string;
}

const categories: { key: ExpenseCategory; icon: string; color: string }[] = [
  { key: 'TRAVEL', icon: 'airplane', color: '#1890ff' },
  { key: 'MEAL', icon: 'restaurant', color: '#52c41a' },
  { key: 'TRANSPORT', icon: 'car', color: '#722ed1' },
  { key: 'OFFICE', icon: 'briefcase', color: '#fa8c16' },
  { key: 'ENTERTAINMENT', icon: 'people', color: '#eb2f96' },
  { key: 'COMMUNICATION', icon: 'call', color: '#13c2c2' },
  { key: 'OTHER', icon: 'ellipsis-horizontal', color: '#666' },
];

export default function ExpenseCreateScreen() {
  const navigation = useNavigation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<ExpenseItemInput[]>([
    {
      id: '1',
      category: 'OTHER',
      description: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
    },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentItemId, setCurrentItemId] = useState<string | null>(null);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        category: 'OTHER',
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) {
      Alert.alert('提示', '至少需要一项费用');
      return;
    }
    setItems(items.filter((i) => i.id !== id));
  };

  const updateItem = (id: string, field: keyof ExpenseItemInput, value: string) => {
    setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)));
  };

  const openDatePicker = (itemId: string) => {
    setCurrentItemId(itemId);
    setShowDatePicker(true);
  };

  const handleDateSelect = (date: string) => {
    if (currentItemId) {
      updateItem(currentItemId, 'date', date);
    }
  };

  const openCategoryPicker = (itemId: string) => {
    setCurrentItemId(itemId);
    setShowCategoryPicker(true);
  };

  const handleCategorySelect = (category: ExpenseCategory) => {
    if (currentItemId) {
      updateItem(currentItemId, 'category', category);
    }
    setShowCategoryPicker(false);
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  };

  const handleSave = async (submit: boolean) => {
    if (!title.trim()) {
      Alert.alert('提示', '请输入报销标题');
      return;
    }

    const validItems = items.filter((i) => i.description.trim() && parseFloat(i.amount) > 0);
    if (validItems.length === 0) {
      Alert.alert('提示', '请至少添加一项费用');
      return;
    }

    setIsSubmitting(true);

    try {
      const expense = await expenseService.createExpense({
        title: title.trim(),
        description: description.trim() || undefined,
        items: validItems.map((i) => ({
          category: i.category,
          description: i.description.trim(),
          amount: parseFloat(i.amount),
          date: i.date,
        })),
      });

      if (submit) {
        await expenseService.submitExpense(expense.id);
        Alert.alert('成功', '报销单已提交审批');
      } else {
        Alert.alert('成功', '报销单已保存为草稿');
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('错误', '保存失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    return `${month}月${day}日`;
  };

  const getCategoryInfo = (category: ExpenseCategory) => {
    return categories.find((c) => c.key === category) || categories[categories.length - 1];
  };

  const total = calculateTotal();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scrollView}>
        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>基本信息</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="报销标题 (如: 北京出差费用)"
            placeholderTextColor="#999"
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={styles.descriptionInput}
            placeholder="备注说明 (选填)"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={2}
          />
        </View>

        {/* Expense Items */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>费用明细</Text>
            <TouchableOpacity onPress={addItem} style={styles.addButton}>
              <Ionicons name="add-circle" size={24} color="#1890ff" />
            </TouchableOpacity>
          </View>

          {items.map((item, index) => {
            const categoryInfo = getCategoryInfo(item.category);
            return (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemIndex}>#{index + 1}</Text>
                  {items.length > 1 && (
                    <TouchableOpacity onPress={() => removeItem(item.id)}>
                      <Ionicons name="close-circle" size={20} color="#ff4d4f" />
                    </TouchableOpacity>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.categorySelect}
                  onPress={() => openCategoryPicker(item.id)}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: categoryInfo.color + '20' }]}>
                    <Ionicons name={categoryInfo.icon as any} size={20} color={categoryInfo.color} />
                  </View>
                  <Text style={styles.categoryText}>
                    {ExpenseCategoryLabels[item.category]}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#999" />
                </TouchableOpacity>

                <TextInput
                  style={styles.itemInput}
                  placeholder="费用说明"
                  placeholderTextColor="#999"
                  value={item.description}
                  onChangeText={(v) => updateItem(item.id, 'description', v)}
                />

                <View style={styles.itemRow}>
                  <TouchableOpacity
                    style={styles.dateInput}
                    onPress={() => openDatePicker(item.id)}
                  >
                    <Ionicons name="calendar-outline" size={16} color="#666" />
                    <Text style={styles.dateText}>{formatDate(item.date)}</Text>
                  </TouchableOpacity>

                  <View style={styles.amountInput}>
                    <Text style={styles.currencySymbol}>¥</Text>
                    <TextInput
                      style={styles.amountValue}
                      placeholder="0.00"
                      placeholderTextColor="#999"
                      value={item.amount}
                      onChangeText={(v) => updateItem(item.id, 'amount', v)}
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Total */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>费用总计</Text>
          <Text style={styles.totalAmount}>¥ {total.toFixed(2)}</Text>
        </View>

        <View style={styles.spacer} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={[styles.actionButton, styles.draftButton]}
          onPress={() => handleSave(false)}
          disabled={isSubmitting}
        >
          <Text style={styles.draftButtonText}>存为草稿</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.submitButton]}
          onPress={() => handleSave(true)}
          disabled={isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? '提交中...' : '提交审批'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Date Picker */}
      <DatePicker
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onSelect={handleDateSelect}
        selectedDate={
          currentItemId
            ? items.find((i) => i.id === currentItemId)?.date || new Date().toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0]
        }
      />

      {/* Category Picker Modal */}
      {showCategoryPicker && (
        <View style={styles.modalOverlay}>
          <View style={styles.categoryModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>选择费用类型</Text>
              <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <View style={styles.categoryGrid}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.key}
                  style={styles.categoryOption}
                  onPress={() => handleCategorySelect(cat.key)}
                >
                  <View style={[styles.categoryOptionIcon, { backgroundColor: cat.color + '20' }]}>
                    <Ionicons name={cat.icon as any} size={24} color={cat.color} />
                  </View>
                  <Text style={styles.categoryOptionText}>
                    {ExpenseCategoryLabels[cat.key]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  addButton: {
    padding: 4,
  },
  titleInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#333',
    marginTop: 12,
  },
  descriptionInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
    marginTop: 12,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  itemCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemIndex: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1890ff',
  },
  categorySelect: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  categoryText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  itemInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
  },
  dateInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
  },
  dateText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 6,
  },
  amountInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
  },
  currencySymbol: {
    fontSize: 14,
    color: '#666',
    marginRight: 4,
  },
  amountValue: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    textAlign: 'right',
  },
  totalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginTop: 12,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
  },
  totalLabel: {
    fontSize: 15,
    color: '#666',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  spacer: {
    height: 100,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  draftButton: {
    backgroundColor: '#f5f5f5',
  },
  draftButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#1890ff',
  },
  submitButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  categoryModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 34,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
  },
  categoryOption: {
    width: '25%',
    alignItems: 'center',
    padding: 12,
  },
  categoryOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryOptionText: {
    fontSize: 12,
    color: '#333',
    marginTop: 6,
  },
});
