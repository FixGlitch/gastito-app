import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../../lib/store/auth";
import { expensesAPI } from "../../../lib/api/client";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import { CategorySelector } from "../../../components/expense/CategorySelector";
import { ArrowLeft, Check } from "lucide-react-native";
import { DEFAULT_CATEGORIES, Category } from "../../../types";
import { useState as useAmountState } from "react";

export default function AddExpenseScreen() {
  const [selectedCategory, setSelectedCategory] = useState<Category>(DEFAULT_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = useAuthStore((s) => s.token);

  const mutation = useMutation({
    mutationFn: async () => {
      const amountNum = parseFloat(amount.replace(",", "."));
      if (isNaN(amountNum) || amountNum <= 0) {
        throw new Error("Ingresá un monto válido");
      }
      if (!selectedCategory) {
        throw new Error("Seleccioná una categoría");
      }
      return expensesAPI.create({
        description,
        amount: amountNum,
        category: selectedCategory.key,
        date: new Date().toISOString().split('T')[0],
      }, token!);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['recent-expenses'] });
      router.back();
    },
  });

  const handleNumberPress = (num: string) => {
    if (num === "⌫") {
      setAmount(prev => prev.slice(0, -1));
    } else if (num === ",") {
      if (!amount.includes(",")) {
        setAmount(prev => prev + ",");
      }
    } else {
      setAmount(prev => prev + num);
    }
  };

  const numbers = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    [",", "0", "⌫"],
  ];

  const displayAmount = amount ? `$${amount}` : "$0";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <ScrollView className="flex-1 px-6 pt-14" keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-xl bg-surface items-center justify-center border border-border/50"
            style={{ minHeight: 48, justifyContent: 'center' }}
          >
            <ArrowLeft size={22} color="#111827" />
          </TouchableOpacity>
          <Text className="text-lg font-bold text-text-primary">Nuevo gasto</Text>
          <View className="w-10" />
        </View>

        {/* Amount Display */}
        <View className="bg-surface rounded-2xl p-6 items-center mb-6 border border-border/50"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <Text className="text-text-tertiary text-sm font-medium mb-2">Monto</Text>
          <Text className="text-5xl font-bold text-text-primary tracking-tight">
            {displayAmount.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
          </Text>
        </View>

        {/* Description */}
        <View className="mb-4">
          <Input
            placeholder="¿En qué gastaste?"
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Category */}
        <View className="mb-6">
          <CategorySelector
            categories={DEFAULT_CATEGORIES}
            selectedKey={selectedCategory?.key || ""}
            onSelect={(cat) => setSelectedCategory(cat)}
          />
        </View>

        {/* Number Pad */}
        <View className="mt-2 mb-6">
          {numbers.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row justify-center gap-4 mb-3">
              {row.map(num => (
                <TouchableOpacity
                  key={num}
                  onPress={() => handleNumberPress(num)}
                  className="w-20 h-16 rounded-2xl bg-surface items-center justify-center border border-border/30"
                  style={{
                    minHeight: 64,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.03,
                    shadowRadius: 2,
                    elevation: 1,
                  }}
                >
                  <Text className={`text-2xl font-semibold text-text-primary ${num === ',' ? 'text-primary' : ''} ${num === '⌫' ? 'text-text-tertiary' : ''}`}>
                    {num}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>

        {/* Submit */}
        <View className="pb-8">
          <Button
            title="Guardar gasto"
            onPress={() => mutation.mutate()}
            loading={mutation.isPending}
            size="lg"
            icon={<Check size={18} color="white" />}
            disabled={!amount || !description}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
