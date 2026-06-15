import React from "react";
import { View, Text, TextInput, TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, className, ...props }: InputProps) {
  return (
    <View className="mb-4">
      {label && (
        <Text className="text-sm font-medium text-text-primary mb-1.5">{label}</Text>
      )}
      <TextInput
        className={`h-12 bg-surface rounded-xl border px-4 text-text-primary text-base ${
          error ? "border-alert" : "border-border"
        } ${className || ""}`}
        placeholderTextColor="#9CA3AF"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.03,
          shadowRadius: 2,
          elevation: 1,
        }}
        {...props}
      />
      {error && (
        <Text className="text-alert text-xs mt-1 ml-1">{error}</Text>
      )}
      {hint && !error && (
        <Text className="text-text-tertiary text-xs mt-1 ml-1">{hint}</Text>
      )}
    </View>
  );
}
