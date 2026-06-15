import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../../lib/store/auth";
import { authAPI } from "../../../lib/api/client";
import { Card } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import { User, KeyRound, LogOut, Shield, ChevronRight } from "lucide-react-native";
import { useRouter } from "expo-router";

export default function SettingsScreen() {
  const logout = useAuthStore((s) => s.logout);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const { data: profile } = useQuery({
    queryKey: ['me'],
    queryFn: () => authAPI.getProfile(token!),
    enabled: !!token,
  });

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setEmail(profile.email || "");
    }
  }, [profile]);

  const updateProfileMutation = useMutation({
    mutationFn: () => authAPI.updateProfile({ name, email }, token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      Alert.alert("Listo", "Perfil actualizado correctamente");
    },
    onError: () => Alert.alert("Error", "No se pudo actualizar el perfil"),
  });

  const changePasswordMutation = useMutation({
    mutationFn: () => authAPI.changePassword({ currentPassword, newPassword }, token!),
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      Alert.alert("Listo", "Contraseña cambiada correctamente");
    },
    onError: () => Alert.alert("Error", "No se pudo cambiar la contraseña"),
  });

  const handleLogout = () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Estás seguro? Vas a necesitar volver a iniciar sesión.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Cerrar sesión",
          style: "destructive",
          onPress: () => {
            logout();
            router.replace("/(auth)/login");
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <ScrollView className="flex-1 px-6 pt-14 pb-8" keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="mb-8">
          <Text className="text-2xl font-bold text-text-primary">Ajustes</Text>
          <Text className="text-text-secondary text-sm mt-0.5">Administrá tu cuenta</Text>
        </View>

        {/* Profile Section */}
        <Card className="mb-6">
          <View className="flex-row items-center mb-5">
            <View className="w-12 h-12 rounded-2xl bg-primary-50 items-center justify-center mr-4">
              <User size={24} color="#8B5CF6" />
            </View>
            <View>
              <Text className="text-lg font-bold text-text-primary">Perfil</Text>
              <Text className="text-text-tertiary text-sm">Tu información personal</Text>
            </View>
          </View>

          <Input
            label="Nombre"
            value={name}
            onChangeText={setName}
            placeholder="Tu nombre"
          />
          <Input
            label="Correo electrónico"
            value={email}
            onChangeText={setEmail}
            placeholder="tu@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Button
            title="Guardar cambios"
            onPress={() => updateProfileMutation.mutate()}
            loading={updateProfileMutation.isPending}
            size="md"
          />
        </Card>

        {/* Password Section */}
        <Card className="mb-6">
          <View className="flex-row items-center mb-5">
            <View className="w-12 h-12 rounded-2xl bg-warning-50 items-center justify-center mr-4">
              <KeyRound size={24} color="#F59E0B" />
            </View>
            <View>
              <Text className="text-lg font-bold text-text-primary">Contraseña</Text>
              <Text className="text-text-tertiary text-sm">Cambiá tu contraseña</Text>
            </View>
          </View>

          <Input
            label="Contraseña actual"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="••••••••"
            secureTextEntry
          />
          <Input
            label="Nueva contraseña"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Mínimo 6 caracteres"
            secureTextEntry
          />
          <Button
            title="Cambiar contraseña"
            onPress={() => changePasswordMutation.mutate()}
            loading={changePasswordMutation.isPending}
            size="md"
            variant="secondary"
          />
        </Card>

        {/* Account Info */}
        <Card className="mb-6">
          <View className="flex-row items-center mb-3">
            <View className="w-12 h-12 rounded-2xl bg-primary-50 items-center justify-center mr-4">
              <Shield size={24} color="#8B5CF6" />
            </View>
            <View>
              <Text className="text-lg font-bold text-text-primary">Cuenta</Text>
              <Text className="text-text-tertiary text-sm">{user?.email || ""}</Text>
            </View>
          </View>
          <View className="flex-row items-center justify-between py-3 border-t border-border/50">
            <Text className="text-text-secondary text-sm">Miembro desde</Text>
            <Text className="text-text-primary text-sm font-medium">2026</Text>
          </View>
        </Card>

        {/* Logout */}
        <Button
          title="Cerrar sesión"
          onPress={handleLogout}
          variant="danger"
          size="lg"
          icon={<LogOut size={18} color="white" />}
        />

        <Text className="text-text-tertiary text-xs text-center mt-6">
          Gastito v1.0 · Tus finanzas simples
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
