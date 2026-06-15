import React, { useState, useMemo } from "react";
import { View, Text, FlatList, TouchableOpacity, Alert, TextInput, RefreshControl } from "react-native";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../../../lib/store/auth";
import { expensesAPI } from "../../../lib/api/client";
import { ExpenseItem } from "../../../components/expense/ExpenseItem";
import { Button } from "../../../components/ui/Button";
import { Plus, Search, SlidersHorizontal, X } from "lucide-react-native";
import { useRouter } from "expo-router";

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

export default function ExpensesListScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = useAuthStore((s) => s.token);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [refreshing, setRefreshing] = useState(false);

  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ['expenses', selectedMonth],
    queryFn: () => expensesAPI.list(token!, { month: selectedMonth }),
    enabled: !!token,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => expensesAPI.delete(id, token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['recent-expenses'] });
    },
  });

  const filteredExpenses = useMemo(() =>
    expenses?.filter((e: any) =>
      !search ||
      e.description?.toLowerCase().includes(search.toLowerCase()) ||
      e.category?.toLowerCase().includes(search.toLowerCase())
    ) || [],
    [expenses, search]
  );

  const handleDelete = (id: string) => {
    Alert.alert(
      "Eliminar gasto",
      "¿Estás seguro? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => deleteMutation.mutate(id),
        }
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['expenses'] });
    setRefreshing(false);
  };

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [year, month] = selectedMonth.split('-');
  const monthLabel = `${MONTHS[parseInt(month) - 1]} ${year}`;

  const prevMonth = () => {
    const d = new Date(parseInt(year), parseInt(month) - 2, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const nextMonth = () => {
    const d = new Date(parseInt(year), parseInt(month), 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const totalAmount = useMemo(
    () => filteredExpenses.reduce((sum: number, e: any) => sum + Number(e.amount), 0),
    [filteredExpenses]
  );

  return (
    <View className="flex-1 bg-background">
      <View className="px-6 pt-14 pb-2">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-5">
          <Text className="text-2xl font-bold text-text-primary">Gastos</Text>
          <TouchableOpacity
            onPress={() => router.push("/(app)/expenses/add")}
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

        {/* Month Selector */}
        <View className="flex-row items-center justify-between bg-surface rounded-xl p-1 border border-border/50 mb-3">
          <TouchableOpacity onPress={prevMonth} className="px-3 py-2 rounded-lg" style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text className="text-text-primary text-lg font-medium">‹</Text>
          </TouchableOpacity>
          <Text className="text-text-primary font-semibold text-base">{monthLabel}</Text>
          <TouchableOpacity
            onPress={nextMonth}
            className="px-3 py-2 rounded-lg"
            style={{ minHeight: 44, justifyContent: 'center' }}
            disabled={selectedMonth >= currentMonth}
          >
            <Text className={`text-lg font-medium ${selectedMonth >= currentMonth ? 'text-text-tertiary' : 'text-text-primary'}`}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View className="flex-row items-center gap-2 mb-3">
          <View className="flex-1 flex-row items-center bg-surface rounded-xl border border-border/50 px-4 h-11">
            <Search size={18} color="#9CA3AF" />
            <TextInput
              className="flex-1 ml-2.5 text-text-primary text-base"
              placeholder="Buscar gastos..."
              placeholderTextColor="#9CA3AF"
              value={search}
              onChangeText={setSearch}
            />
            {search ? (
              <TouchableOpacity onPress={() => setSearch("")} style={{ minHeight: 44, justifyContent: 'center' }}>
                <X size={18} color="#9CA3AF" />
              </TouchableOpacity>
            ) : null}
          </View>
          <TouchableOpacity
            onPress={() => selectedMonth === currentMonth ? null : setSelectedMonth(currentMonth)}
            className="h-11 px-3 rounded-xl bg-surface border border-border/50 items-center justify-center"
            style={{ minHeight: 44 }}
          >
            <Text className="text-xs text-text-secondary font-medium">Hoy</Text>
          </TouchableOpacity>
        </View>

        {/* Summary Bar */}
        {filteredExpenses.length > 0 && (
          <View className="bg-primary-50 rounded-xl px-4 py-3 flex-row items-center justify-between mb-2"
            style={{
              shadowColor: "#8B5CF6",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <Text className="text-text-secondary text-sm font-medium">{filteredExpenses.length} gastos</Text>
            <Text className="text-primary font-bold text-lg">
              ${totalAmount.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </Text>
          </View>
        )}
      </View>

      {/* List */}
      <FlatList
        data={filteredExpenses}
        contentContainerClassName="px-6 pb-8"
        renderItem={({ item }) => (
          <View className="bg-surface rounded-xl px-4 border border-border/50 mb-2"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.03,
              shadowRadius: 4,
              elevation: 1,
            }}
          >
            <ExpenseItem
              expense={item}
              onDelete={() => handleDelete(item.id)}
            />
          </View>
        )}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B5CF6" />
        }
        ListEmptyComponent={
          <View className="items-center py-16">
            <View className="w-16 h-16 rounded-full bg-primary-50 items-center justify-center mb-4">
              <Search size={28} color="#8B5CF6" />
            </View>
            <Text className="text-text-primary font-medium text-lg">
              {search ? "Sin resultados" : "No hay gastos"}
            </Text>
            <Text className="text-text-tertiary text-sm mt-1">
              {search ? "Probá con otro término de búsqueda" : "Registrá tu primer gasto"}
            </Text>
            {!search && (
              <TouchableOpacity
                onPress={() => router.push("/(app)/expenses/add")}
                className="mt-5 bg-primary rounded-xl px-6 py-3"
              >
                <Text className="text-white font-semibold">Nuevo gasto</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </View>
  );
}
