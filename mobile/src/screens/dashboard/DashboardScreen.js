import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, SafeAreaView, TouchableOpacity } from 'react-native';
import { useAuth, API_URL } from '../../context/AuthContext';
import axios from 'axios';
import { LineChart, PieChart } from 'react-native-gifted-charts';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

export default function DashboardScreen() {
  const { user, logout, token } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [analyticsRes, budgetsRes] = await Promise.all([
        axios.get(`${API_URL}/api/analytics`, { headers: { token } }),
        axios.get(`${API_URL}/api/budgets`, { headers: { token } })
      ]);
      setAnalytics(analyticsRes.data);
      setBudgets(budgetsRes.data);
    } catch (err) {
      console.error('Fetch dashboard error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const getLineData = () => {
    if (!analytics?.monthlySpending) return [{value: 0}];
    return analytics.monthlySpending.map(item => ({
      value: item.amount,
      label: item.name.substring(0, 3)
    }));
  };

  const summary = analytics?.summary || { totalExpenses: 0, monthlyExpenses: 0, transactionCount: 0 };
  const overallBudget = budgets.find(b => b.category === 'overall') || { limit: 0, spent: 0 };
  const overallRemaining = Math.max(overallBudget.limit - summary.monthlyExpenses, 0);

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <LinearGradient
        colors={['rgba(139, 92, 246, 0.05)', 'rgba(59, 130, 246, 0.05)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 600 }}
      />
      
      <ScrollView 
        className="flex-1 px-4 pt-6"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B5CF6" />}
      >
        {/* Header */}
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </Text>
            <Text className="text-2xl font-extrabold text-slate-900">
              Hi, {user?.fullName?.split(' ')[0] || 'User'}
            </Text>
          </View>
          <TouchableOpacity 
            onPress={logout}
            className="w-10 h-10 rounded-full bg-purple-100 items-center justify-center border border-purple-200"
          >
            <Text className="text-purple-600 font-bold text-lg">{user?.fullName?.charAt(0) || 'U'}</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Stats Grid */}
        <View className="flex-row flex-wrap justify-between mb-6">
          <View className="w-[48%] bg-white/90 border border-slate-200/60 rounded-3xl p-4 shadow-sm mb-4">
            <Text className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total Spend</Text>
            <Text className="text-lg font-extrabold text-slate-900">₹{summary.totalExpenses.toLocaleString()}</Text>
          </View>
          <View className="w-[48%] bg-white/90 border border-slate-200/60 rounded-3xl p-4 shadow-sm mb-4">
            <Text className="text-[10px] font-bold text-slate-400 uppercase mb-1">This Month</Text>
            <Text className="text-lg font-extrabold text-slate-900">₹{summary.monthlyExpenses.toLocaleString()}</Text>
          </View>
          <View className="w-[48%] bg-white/90 border border-slate-200/60 rounded-3xl p-4 shadow-sm">
            <Text className="text-[10px] font-bold text-slate-400 uppercase mb-1">Transactions</Text>
            <Text className="text-lg font-extrabold text-slate-900">{summary.transactionCount}</Text>
          </View>
          <View className="w-[48%] bg-white/90 border border-slate-200/60 rounded-3xl p-4 shadow-sm">
            <Text className="text-[10px] font-bold text-slate-400 uppercase mb-1">Budget Left</Text>
            <Text className="text-lg font-extrabold text-amber-600">₹{overallRemaining.toLocaleString()}</Text>
          </View>
        </View>

        {/* Spending Trend Chart */}
        <View className="bg-white/90 border border-slate-200/60 rounded-3xl p-5 shadow-sm mb-6">
          <Text className="text-base font-bold text-slate-900 mb-6">Monthly Spending Trend</Text>
          <LineChart
            data={getLineData()}
            width={300}
            height={180}
            thickness={3}
            color="#8B5CF6"
            startFillColor="rgba(139, 92, 246, 0.3)"
            endFillColor="rgba(139, 92, 246, 0.01)"
            startOpacity={0.9}
            endOpacity={0.2}
            spacing={40}
            hideRules
            yAxisColor="transparent"
            xAxisColor="rgba(148, 163, 184, 0.2)"
            yAxisTextStyle={{ color: '#94A3B8', fontSize: 10 }}
            xAxisLabelTextStyle={{ color: '#94A3B8', fontSize: 10 }}
            dataPointsColor="#8B5CF6"
            pointerConfig={{
              pointerStripHeight: 160,
              pointerStripColor: 'lightgray',
              pointerStripWidth: 2,
              pointerColor: 'lightgray',
              radius: 6,
              pointerLabelWidth: 100,
              pointerLabelHeight: 90,
              activatePointersOnLongPress: true,
              autoAdjustPointerLabelPosition: true,
            }}
          />
        </View>

        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
