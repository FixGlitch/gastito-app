import React from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import * as LucideIcons from "lucide-react-native";

interface Category {
  key: string;
  label: string;
  icon: string;
  color: string;
}

interface CategorySelectorProps {
  categories: Category[];
  selectedKey: string;
  onSelect: (category: Category) => void;
}

export function CategorySelector({ categories, selectedKey, onSelect }: CategorySelectorProps) {
  const getIcon = (iconName: string) => {
    const IconComponent = (LucideIcons as any)[iconName];
    return IconComponent || LucideIcons.HelpCircle;
  };

  return (
    <View>
      <Text className="text-sm font-medium text-text-primary mb-3">Categoría</Text>
      <FlatList
        data={categories}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-3"
        renderItem={({ item }) => {
          const Icon = getIcon(item.icon);
          const isSelected = item.key === selectedKey;
          return (
            <TouchableOpacity
              onPress={() => onSelect(item)}
              activeOpacity={0.7}
              className={`px-4 py-3 rounded-xl flex-row items-center min-h-[48px] ${
                isSelected ? 'bg-primary' : 'bg-surface border border-border/50'
              }`}
              style={isSelected ? {
                shadowColor: "#8B5CF6",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
                elevation: 4,
              } : {}}
            >
              <View className={`w-8 h-8 rounded-lg items-center justify-center ${isSelected ? 'bg-white/20' : ''}`}>
                <Icon size={20} color={isSelected ? "white" : item.color} />
              </View>
              <Text className={`ml-2 text-sm font-medium ${
                isSelected ? 'text-white' : 'text-text-primary'
              }`}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        }}
        keyExtractor={item => item.key}
      />
    </View>
  );
}
