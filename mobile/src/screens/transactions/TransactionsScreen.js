import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuth, API_URL } from '../../context/AuthContext';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';

export default function TransactionsScreen() {
  const { token } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/invoices`, { headers: { token } });
      setInvoices(res.data);
    } catch (err) {
      console.error('Fetch transactions error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTransactions();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Unknown Date';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <LinearGradient
        colors={['rgba(139, 92, 246, 0.05)', 'rgba(59, 130, 246, 0.05)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 600 }}
      />
      
      <View className="px-6 pt-6 pb-4">
        <Text className="text-3xl font-extrabold text-slate-900">Transactions</Text>
        <Text className="text-slate-500 text-sm mt-1">Your recent expenses and receipts</Text>
      </View>

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#8B5CF6" />
        </View>
      ) : (
        <ScrollView 
          className="flex-1 px-4"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B5CF6" />}
        >
          {invoices.length === 0 ? (
            <View className="py-10 items-center">
              <Text className="text-slate-400 text-center">No transactions found.</Text>
            </View>
          ) : (
            invoices.map((inv, index) => (
              <View 
                key={inv._id || index}
                className="bg-white/80 border border-slate-200/60 rounded-3xl p-4 shadow-sm mb-3 flex-row justify-between items-center"
              >
                <View className="flex-1 pr-2">
                  <Text className="text-base font-bold text-slate-900" numberOfLines={1}>
                    {inv.merchantName || 'Unknown Merchant'}
                  </Text>
                  <View className="flex-row items-center mt-1">
                    <View className="bg-purple-100 px-2 py-0.5 rounded-md mr-2">
                      <Text className="text-purple-600 text-[10px] font-bold uppercase">{inv.category || 'General'}</Text>
                    </View>
                    <Text className="text-slate-400 text-xs">{formatDate(inv.invoiceDate)}</Text>
                  </View>
                </View>
                
                <View className="items-end">
                  <Text className="text-lg font-extrabold text-slate-900">
                    ₹{inv.totalAmount?.toLocaleString() || '0'}
                  </Text>
                  <Text className="text-[10px] font-bold text-slate-400 mt-1">
                    {inv.confidenceScore ? `${Math.round(inv.confidenceScore)}% Confidence` : ''}
                  </Text>
                </View>
              </View>
            ))
          )}
          <View className="h-20" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
