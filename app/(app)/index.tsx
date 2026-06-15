import React, { useMemo } from "react";
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../../lib/store/auth";
import { StatCard } from "../../components/ui/Card";
import { RecentExpenses } from "../../components/home/RecentExpenses";
import { TrendingDown, PiggyBank, Target, Plus, Wallet } from "lucide-react-native";
import { useRouter } from "expo-router";
import { expensesAPI, savingsAPI } from "../../lib/api/client";
import { useState } from "react";

export default function HomeScreen() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const [refreshing, setRefreshing] = useState(false);

  const { data: expenses, isLoading: expensesLoading, refetch: refetchExpenses } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => expensesAPI.list(token!),
    enabled: !!token,
  });

  const { data: savingsGoals, isLoading: savingsLoading, refetch: refetchSavings } = useQuery({
    queryKey: ['savings'],
    queryFn: () => savingsAPI.list(token!),
    enabled: !!token,
  });

  const totalExpenses = useMemo(
    () => (expenses || []).reduce((sum: number, e: any) => sum + Number(e.amount), 0),
    [expenses]
  );

  const totalSaved = useMemo(
    () => (savingsGoals || []).reduce((sum: number, g: any) => sum + Number(g.currentAmount), 0),
    [savingsGoals]
  );

  const totalTarget = useMemo(
    () => (savingsGoals || []).reduce((sum: number, g: any) => sum + Number(g.targetAmount), 0),
    [savingsGoals]
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchExpenses(), refetchSavings()]);
    setRefreshing(false);
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B5CF6" />
      }
    >
      {/* Header */}
      <View className="px-6 pt-14 pb-4">
        <View className="flex-row items-center justify-between mb-2">
          <View>
            <Text className="text-text-secondary text-sm font-medium">Bienvenido de nuevo,</Text>
            <Text className="text-2xl font-bold text-text-primary">{user?.name || 'Usuario'}</Text>
          </View>
          <View className="w-12 h-12 rounded-full bg-primary-100 items-center justify-center border-2 border-primary-200">
            <Wallet size={22} color="#8B5CF6" />
          </View>
        </View>

        {/* Hero Card */}
        <View
          className="mt-5 rounded-2xl p-6"
          style={{
            backgroundColor: "#8B5CF6",
            shadowColor: "#8B5CF6",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 8,
          }}
        >
          <Text className="text-white/80 text-sm font-medium">Total gastado este mes</Text>
          <Text className="text-white text-4xl font-bold mt-1">
            ${totalExpenses.toLocaleString('es-AR')}
          </Text>
          <View className="flex-row mt-4 pt-4 border-t border-white/20">
            <View className="flex-1">
              <Text className="text-white/70 text-xs">Ahorrado</Text>
              <Text className="text-white text-lg font-bold">${totalSaved.toLocaleString('es-AR')}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/70 text-xs">Metas</Text>
              <Text className="text-white text-lg font-bold">{(savingsGoals || []).length}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/70 text-xs">Gastos</Text>
              <Text className="text-white text-lg font-bold">{(expenses || []).length}</Text>
            </View>
          </View>
        </View>

        {/* Stats Grid */}
        <View className="flex-row gap-3 mt-5">
          <StatCard
            title="Gastado"
            value={`$${totalExpenses.toLocaleString('es-AR')}`}
            icon={TrendingDown}
            color="alert"
            subtitle="Este mes"
          />
          <StatCard
            title="Ahorro"
            value={`$${totalSaved.toLocaleString('es-AR')}`}
            icon={PiggyBank}
            color="success"
            subtitle={`${totalTarget > 0 ? ((totalSaved/totalTarget)*100).toFixed(0) + '% de meta' : 'Sin meta'}`}
          />
          <StatCard
            title="Metas"
            value={`${(savingsGoals || []).length}`}
            icon={Target}
            color="primary"
            subtitle="Activas"
          />
        </View>

        {/* Recent Expenses Section */}
        <View className="flex-row items-center justify-between mt-8 mb-4">
          <Text className="text-lg font-bold text-text-primary">Últimos gastos</Text>
          <TouchableOpacity
            onPress={() => router.push("/(app)/expenses")}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center bg-primary-50 rounded-full px-3 py-1.5">
              <Text className="text-primary font-semibold text-sm mr-1">Ver todos</Text>
              <TrendingDown size={14} color="#8B5CF6" />
            </View>
          </TouchableOpacity>
        </View>

        <RecentExpenses />

        {/* Bottom spacing for FAB */}
        <View className="h-24" />
      </View>

      {/* Floating Action Button */}
      <TouchableOpacity
        onPress={() => router.push("/(app)/expenses/add")}
        className="absolute bottom-8 right-6 w-14 h-14 rounded-full bg-primary items-center justify-center"
        style={{
          shadowColor: "#8B5CF6",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.35,
          shadowRadius: 12,
          elevation: 10,
        }}
      >
        <Plus size={28} color="white" />
      </TouchableOpacity>
    </ScrollView>
  );
}
