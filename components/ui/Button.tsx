import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, View } from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  loading,
  size = "md",
  variant = "primary",
  disabled,
  className,
  icon,
  fullWidth = true,
}: ButtonProps) {
  const sizeStyles = {
    xs: { height: 32, px: "px-3", textSize: "text-xs" },
    sm: { height: 36, px: "px-4", textSize: "text-sm" },
    md: { height: 44, px: "px-5", textSize: "text-sm" },
    lg: { height: 52, px: "px-6", textSize: "text-base" },
  };

  const variantStyles = {
    primary: "bg-primary",
    secondary: "bg-surface border border-border",
    ghost: "bg-transparent",
    danger: "bg-alert",
  };

  const textVariantStyles = {
    primary: "text-text-inverse",
    secondary: "text-text-primary",
    ghost: "text-primary font-medium",
    danger: "text-text-inverse",
  };

  const s = sizeStyles[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      className={`${s.height} ${s.px} ${variantStyles[variant]} rounded-xl items-center justify-center flex-row ${fullWidth ? "" : "self-start"} ${disabled || loading ? "opacity-50" : ""} ${className || ""}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" || variant === "danger" ? "white" : "#8B5CF6"} size="small" />
      ) : (
        <View className="flex-row items-center gap-2">
          {icon && icon}
          <Text className={`${s.textSize} font-semibold ${textVariantStyles[variant]}`}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
