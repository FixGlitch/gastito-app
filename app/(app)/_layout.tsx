import React from "react";
import { Tabs, useRouter } from "expo-router";
import { View, TouchableOpacity, Text } from "react-native";
import * as LucideIcons from "lucide-react-native";

function CustomTabBar({ state, descriptors, navigation }: any) {
  const router = useRouter();

  const tabs = [
    { key: "index", icon: LucideIcons.Home, label: "Inicio" },
    { key: "expenses/index", icon: LucideIcons.Receipt, label: "Gastos" },
    { key: "__add__", icon: LucideIcons.Plus, label: "", isAdd: true },
    { key: "savings/index", icon: LucideIcons.PiggyBank, label: "Ahorros" },
    { key: "settings/index", icon: LucideIcons.Settings, label: "Ajustes" },
  ];

  const getIndex = (key: string) => {
    if (key === "expenses/index") return 1;
    if (key === "savings/index") return 3;
    if (key === "settings/index") return 4;
    return 0;
  };

  const activeIndex = state.index;

  return (
    <View
      className="flex-row bg-surface border-t border-border/50"
      style={{
        paddingBottom: 24,
        paddingTop: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 8,
      }}
    >
      {tabs.map((tab, idx) => {
        if (tab.isAdd) {
          return (
            <View key="add" className="flex-1 items-center justify-center">
              <TouchableOpacity
                onPress={() => router.push("/(app)/expenses/add")}
                className="w-14 h-14 rounded-full bg-primary items-center justify-center"
                style={{
                  marginTop: -28,
                  shadowColor: "#8B5CF6",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.35,
                  shadowRadius: 8,
                  elevation: 8,
                }}
              >
                <LucideIcons.Plus size={28} color="white" />
              </TouchableOpacity>
            </View>
          );
        }

        const tabIndex = getIndex(tab.key);
        const isActive = activeIndex === tabIndex;

        return (
          <TouchableOpacity
            key={tab.key}
            className="flex-1 items-center justify-center"
            onPress={() => {
              const targetRoute = tab.key;
              navigation.navigate(targetRoute);
            }}
            activeOpacity={0.7}
          >
            <View className="items-center justify-center px-3">
              <tab.icon
                size={22}
                color={isActive ? "#8B5CF6" : "#9CA3AF"}
              />
              <Text
                className={`text-[10px] mt-1 font-medium ${
                  isActive ? "text-primary" : "text-text-tertiary"
                }`}
              >
                {tab.label}
              </Text>
              {isActive && (
                <View className="w-1 h-1 rounded-full bg-primary mt-0.5" />
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' },
      }}
      tabBar={props => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="expenses/index" />
      <Tabs.Screen name="expenses/add" />
      <Tabs.Screen name="savings/index" />
      <Tabs.Screen name="savings/add" />
      <Tabs.Screen name="settings/index" />
    </Tabs>
  );
}
