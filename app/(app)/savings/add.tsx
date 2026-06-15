import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../../lib/store/auth";
import { savingsAPI } from "../../../lib/api/client";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { useRouter } from "expo-router";
import { ArrowLeft, PiggyBank, Check } from "lucide-react-native";

export default function AddSavingsScreen() {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: () => {
      const amountNum = parseFloat(amount.replace(",", "."));
      return savingsAPI.create({
        name,
        amount: amountNum,
        currentAmount: 0,
      }, token!);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings'] });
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

  return (
    <ScrollView className="flex-1 bg-background px-6 pt-14">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-6">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-xl bg-surface items-center justify-center border border-border/50"
          style={{ minHeight: 48, justifyContent: 'center' }}
        >
          <ArrowLeft size={22} color="#111827" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-text-primary">Nueva meta</Text>
        <View className="w-10" />
      </View>

      {/* Icon */}
      <View className="items-center mb-6">
        <View className="w-16 h-16 rounded-full bg-success-50 items-center justify-center mb-3">
          <PiggyBank size={32} color="#10B981" />
        </View>
        <Text className="text-text-secondary text-sm">Definí tu objetivo de ahorro</Text>
      </View>

      {/* Name Input */}
      <View className="mb-6">
        <Input
          label="Nombre de la meta"
          placeholder="Ej: Viaje a la costa"
          value={name}
          onChangeText={setName}
        />
      </View>

      {/* Amount Display */}
      <View className="bg-surface rounded-2xl p-6 items-center mb-4 border border-border/50"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.04,
          shadowRadius: 8,
          elevation: 2,
        }}
      >
        <Text className="text-text-tertiary text-sm font-medium mb-2">Monto objetivo</Text>
        <Text className="text-5xl font-bold text-text-primary tracking-tight">
          ${amount ? parseInt(amount.replace(/\D/g, '')).toLocaleString('es-AR') : '0'}
        </Text>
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
                <Text className={`text-2xl font-semibold text-text-primary ${num === ',' ? 'text-success' : ''} ${num === '⌫' ? 'text-text-tertiary' : ''}`}>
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
          title="Crear meta"
          onPress={() => mutation.mutate()}
          loading={mutation.isPending}
          size="lg"
          icon={<Check size={18} color="white" />}
          disabled={!name || !amount}
        />
      </View>
    </ScrollView>
  );
}
