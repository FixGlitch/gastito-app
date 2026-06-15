import React, { useState } from "react";
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "../../lib/store/auth";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Wallet, LogIn } from "lucide-react-native";

const loginSchema = z.object({
  email: z.string().email("Ingresá un correo válido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const [error, setError] = useState("");
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const router = useRouter();

  const { control, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onSubmit',
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      setError("");
      await login({ email: data.email, password: data.password });
      router.replace("/(app)");
    } catch (err: any) {
      if (err.message?.includes("Network request failed") || err.message?.includes("fetch")) {
        setError("No pudimos conectarnos al servidor. Verificá que el backend esté funcionando.");
      } else {
        setError(err.message || "Credenciales incorrectas");
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6"
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo Section */}
        <View className="items-center mb-10">
          <View className="w-20 h-20 rounded-2xl bg-primary items-center justify-center mb-5"
            style={{
              shadowColor: "#8B5CF6",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <Wallet size={40} color="white" />
          </View>
          <Text className="text-3xl font-bold text-text-primary">Gastito</Text>
          <Text className="text-text-secondary text-base mt-1">Tus finanzas, simples y claras</Text>
        </View>

        {/* Login Form */}
        <View className="bg-surface rounded-2xl p-6 border border-border/50"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 16,
            elevation: 3,
          }}
        >
          <Text className="text-xl font-bold text-text-primary mb-6">Iniciar sesión</Text>

          <Input
            control={control}
            name="email"
            placeholder="tu@email.com"
            label="Correo electrónico"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email?.message}
          />

          <Input
            control={control}
            name="password"
            placeholder="Tu contraseña"
            label="Contraseña"
            secureTextEntry
            error={errors.password?.message}
          />

          {error ? (
            <View className="bg-alert-50 rounded-xl px-4 py-3 mb-4 flex-row items-center">
              <Text className="text-alert text-sm flex-1">{error}</Text>
            </View>
          ) : null}

          <Button
            title="Ingresar"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            size="lg"
            icon={<LogIn size={18} color="white" />}
          />
        </View>

        {/* Register Link */}
        <View className="flex-row justify-center mt-8">
          <Text className="text-text-secondary">¿No tenés cuenta? </Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
            <Text className="text-primary font-semibold">Crear cuenta</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
