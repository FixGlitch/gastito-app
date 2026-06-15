import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import * as LucideIcons from "lucide-react-native";

interface ExpenseItemProps {
  expense: {
    id: string;
    amount: number;
    category: string;
    description: string;
    date: string;
  };
  onPress?: () => void;
  onDelete?: () => void;
}

const categoryIconMap: Record<string, keyof typeof LucideIcons> = {
  'Alimentos': 'UtensilsCrossed',
  'Transporte': 'Car',
  'Sube': 'BusFront',
  'Servicios': 'Zap',
  'Entretenimiento': 'Gamepad2',
  'Salud': 'HeartPulse',
  'Educación': 'GraduationCap',
  'Hogar': 'Home',
  'Ropa': 'Shirt',
  'alimentos': 'UtensilsCrossed',
  'transporte': 'Car',
  'suscripciones': 'Radio',
  'servicios': 'Zap',
  'entretenimiento': 'Gamepad2',
  'salud': 'HeartPulse',
  'educacion': 'GraduationCap',
  'hogar': 'Home',
  'ropa': 'Shirt',
  'otros': 'Ellipsis',
};

const categoryColorMap: Record<string, string> = {
  'Alimentos': '#F59E0B',
  'Transporte': '#8B5CF6',
  'Sube': '#2563EB',
  'Servicios': '#EF4444',
  'Entretenimiento': '#EC4899',
  'Salud': '#16A34A',
  'Educación': '#0EA5E9',
  'Hogar': '#78716C',
  'Ropa': '#A855F7',
  'alimentos': '#F59E0B',
  'transporte': '#8B5CF6',
  'suscripciones': '#2563EB',
  'servicios': '#EF4444',
  'entretenimiento': '#EC4899',
  'salud': '#16A34A',
  'educacion': '#0EA5E9',
  'hogar': '#78716C',
  'ropa': '#A855F7',
  'otros': '#6B7280',
};

export function ExpenseItem({ expense, onPress, onDelete }: ExpenseItemProps) {
  const iconName = categoryIconMap[expense.category] || 'Ellipsis';
  const color = categoryColorMap[expense.category] || '#6B7280';
  const IconComponent = (LucideIcons as any)[iconName];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T12:00:00");
    return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
  };

  const formatAmount = (amount: number) => {
    const formatted = Math.abs(amount).toLocaleString('es-AR', { minimumFractionDigits: 2 });
    return formatted;
  };

  return (
    <View className="flex-row items-center py-3.5">
      <TouchableOpacity
        onPress={onPress}
        className="flex-1 flex-row items-center"
        activeOpacity={0.7}
      >
        <View
          className="w-11 h-11 rounded-2xl items-center justify-center mr-3.5"
          style={{ backgroundColor: color + '18' }}
        >
          {IconComponent && <IconComponent size={20} color={color} />}
        </View>

        <View className="flex-1">
          <Text className="text-[15px] font-medium text-text-primary leading-5">{expense.description}</Text>
          <Text className="text-xs text-text-tertiary mt-0.5">
            {expense.category.charAt(0).toUpperCase() + expense.category.slice(1)} · {formatDate(expense.date)}
          </Text>
        </View>

        <Text className="text-[15px] font-bold text-alert" style={{ color: '#EF4444' }}>
          -${formatAmount(expense.amount)}
        </Text>
      </TouchableOpacity>

      {onDelete && (
        <TouchableOpacity
          onPress={onDelete}
          className="ml-2 w-9 h-9 rounded-xl bg-alert-50 items-center justify-center"
        >
          <LucideIcons.Trash2 size={16} color="#EF4444" />
        </TouchableOpacity>
      )}
    </View>
  );
}
