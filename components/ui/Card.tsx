import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onPress?: () => void;
}

export function Card({ children, className, onPress }: CardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      className={`bg-surface rounded-xl p-4 border border-border/50 ${className}`}
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {children}
    </TouchableOpacity>
  );
}

const colorMap: Record<string, string> = {
  primary: "#8B5CF6",
  success: "#10B981",
  alert: "#EF4444",
  warning: "#F59E0B",
  secondary: "#60A5FA",
};

export function StatCard({
  title,
  value,
  icon: Icon,
  color = "primary",
  subtitle,
}: {
  title: string;
  value: string;
  icon: React.ComponentType<any>;
  color?: string;
  subtitle?: string;
}) {
  const iconColor = colorMap[color] || color;
  const bgMap: Record<string, string> = {
    primary: "bg-primary-50",
    success: "bg-success-50",
    alert: "bg-alert-50",
    warning: "bg-warning-50",
    secondary: "bg-secondary-50",
  };
  const bgColor = bgMap[color] || "bg-primary-50";

  return (
    <Card className={`flex-1 items-center py-4 ${bgColor}/30`}>
      <View className={`w-10 h-10 rounded-xl ${bgColor} items-center justify-center mb-2`}>
        <Icon size={22} color={iconColor} />
      </View>
      <Text className="text-[10px] text-text-secondary uppercase tracking-wide font-medium">{title}</Text>
      <Text className="text-base font-bold mt-0.5" style={{ color: iconColor }}>{value}</Text>
      {subtitle && (
        <Text className="text-[10px] text-text-tertiary mt-0.5">{subtitle}</Text>
      )}
    </Card>
  );
}
