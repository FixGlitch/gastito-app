import React, { useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert, RefreshControl } from "react-native";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../../../lib/store/auth";
import { savingsAPI } from "../../../lib/api/client";
import { Card } from "../../../components/ui/Card";
import { ProgressBar } from "../../../components/ui/ProgressBar";
import { PiggyBank, Plus, Trash2, Target, TrendingUp } from "lucide-react-native";
import { useRouter } from "expo-router";

export default function SavingsScreen() {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);

  const { data: savings = [], isLoading } = useQuery({
    queryKey: ['savings'],
    queryFn: () => savingsAPI.list(token!),
    enabled: !!token,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => savingsAPI.delete(id, token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings'] });
    },
  });

  const handleDelete = (id: string) => {
    Alert.alert("Eliminar meta", "¿Estás seguro? Esta acción no se puede deshacer.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => deleteMutation.mutate(id),
      }
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['savings'] });
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) =>
    `$${Math.round(amount).toLocaleString('es-AR')}`;

  const totalSaved = useMemo(
    () => savings.reduce((sum: number, g: any) => sum + Number(g.currentAmount), 0),
    [savings]
  );

  const totalTarget = useMemo(
    () => savings.reduce((sum: number, g: any) => sum + Number(g.targetAmount), 0),
    [savings]
  );

  const overallProgress = totalTarget > 0 ? Math.min((totalSaved / totalTarget) * 100, 100) : 0;

  return (
    <ScrollView
      className="flex-1 bg-background"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B5CF6" />
      }
    >
      <View className="px-6 pt-14 pb-8">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-2xl font-bold text-text-primary">Ahorros</Text>
            <Text className="text-text-secondary text-sm mt-0.5">Tus metas de ahorro</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(app)/savings/add")}
            className="w-10 h-10 rounded-xl bg-primary items-center justify-center"
            style={{
              shadowColor: "#8B5CF6",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 4,
            }}
          >
            <Plus size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Overall Progress */}
        {savings.length > 0 && (
          <View
            className="rounded-2xl p-5 mb-6"
            style={{
              backgroundColor: "#10B981",
              shadowColor: "#10B981",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.25,
              shadowRadius: 12,
              elevation: 6,
            }}
          >
            <View className="flex-row items-center justify-between mb-1">
              <Text className="text-white/80 text-sm font-medium">Progreso general</Text>
              <View className="flex-row items-center">
                <TrendingUp size={16} color="white" />
                <Text className="text-white text-sm ml-1 font-semibold">{overallProgress.toFixed(0)}%</Text>
              </View>
            </View>
            <Text className="text-white text-3xl font-bold mt-1">
              {formatCurrency(totalSaved)}
            </Text>
            <Text className="text-white/70 text-sm mt-0.5">
              de {formatCurrency(totalTarget)}
            </Text>
            <View className="mt-4">
              <View className="h-2.5 rounded-full bg-white/30 overflow-hidden">
                <View
                  className="h-full rounded-full bg-white"
                  style={{ width: `${overallProgress}%` }}
                />
              </View>
            </View>
            <View className="flex-row justify-between mt-2">
              <Text className="text-white/60 text-xs">{savings.length} metas activas</Text>
              <Text className="text-white/60 text-xs">{overallProgress.toFixed(0)}% completado</Text>
            </View>
          </View>
        )}

        {/* Goals List */}
        {isLoading ? (
          <View className="py-12 items-center">
            <Text className="text-text-tertiary">Cargando metas...</Text>
          </View>
        ) : savings.length === 0 ? (
          <View className="items-center py-16">
            <View className="w-20 h-20 rounded-full bg-success-50 items-center justify-center mb-5">
              <PiggyBank size={36} color="#10B981" />
            </View>
            <Text className="text-text-primary font-bold text-xl">No tenés metas</Text>
            <Text className="text-text-tertiary text-sm mt-1 text-center px-8">
              Creá tu primera meta de ahorro y empezá a seguir tu progreso
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(app)/savings/add")}
              className="mt-6 bg-primary rounded-xl px-6 py-3.5 flex-row items-center"
              style={{
                shadowColor: "#8B5CF6",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <Plus size={20} color="white" />
              <Text className="text-white font-semibold ml-2">Crear meta</Text>
            </TouchableOpacity>
          </View>
        ) : (
          savings.map((goal: any) => {
            const progress = goal.targetAmount > 0
              ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
              : 0;

            return (
              <View key={goal.id} className="mb-3">
                <Card>
                  <View className="flex-row items-center">
                    <View className="w-12 h-12 rounded-2xl bg-success-50 items-center justify-center mr-4">
                      <PiggyBank size={24} color="#10B981" />
                    </View>
                    <View className="flex-1">
                      <View className="flex-row items-center justify-between">
                        <Text className="text-[15px] font-bold text-text-primary">{goal.name}</Text>
                        <TouchableOpacity
                          onPress={() => handleDelete(goal.id)}
                          className="w-8 h-8 rounded-lg bg-alert-50 items-center justify-center"
                        >
                          <Trash2 size={14} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                      <View className="flex-row items-center mt-1.5">
                        <Target size={14} color="#6B7280" />
                        <Text className="text-text-secondary text-sm ml-1.5">
                          {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View className="mt-4">
                    <View className="flex-row justify-between items-center mb-1.5">
                      <Text className="text-text-tertiary text-xs font-medium">Progreso</Text>
                      <Text className="text-text-primary text-xs font-bold">{progress.toFixed(0)}%</Text>
                    </View>
                    <View className="h-3 rounded-full bg-border overflow-hidden">
                      <View
                        className="h-full rounded-full"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: progress >= 100 ? '#10B981' : progress >= 50 ? '#8B5CF6' : '#F59E0B',
                        }}
                      />
                    </View>
                  </View>
                </Card>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}
