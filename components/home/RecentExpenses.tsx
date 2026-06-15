import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../../lib/store/auth";
import { expensesAPI } from "../../lib/api/client";
import { ExpenseItem } from "../expense/ExpenseItem";

export function RecentExpenses() {
  const token = useAuthStore((s) => s.token);

  const { data: expenses, isLoading } = useQuery({
    queryKey: ['recent-expenses'],
    queryFn: () => expensesAPI.list(token!),
    enabled: !!token,
  });

  if (isLoading) {
    return (
      <View className="py-8 items-center">
        <ActivityIndicator size="small" color="#8B5CF6" />
        <Text className="text-text-tertiary text-sm mt-2">Cargando gastos...</Text>
      </View>
    );
  }

  if (!expenses || expenses.length === 0) {
    return (
      <View className="bg-surface rounded-2xl p-8 items-center border border-border/50">
        <Text className="text-text-tertiary text-base">No hay gastos todavía</Text>
        <Text className="text-text-tertiary text-sm mt-1">Registrá tu primer gasto</Text>
      </View>
    );
  }

  const recent = expenses.slice(0, 5);

  return (
    <View className="bg-surface rounded-2xl border border-border/50 overflow-hidden"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      <View className="px-4">
        {recent.map((expense: any, index: number) => (
          <React.Fragment key={expense.id}>
            <ExpenseItem expense={expense} />
            {index < recent.length - 1 && (
              <View className="h-px bg-border/50 ml-14" />
            )}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}
